// فحوص خاصة بالمختبر (يشغّلها scripts/check.mjs ضمن npm run check): سلامة ملفات البيانات.
// قائمة ملفات الـ Service Worker يولّدها البناء تلقائياً، فلا تحتاج فحصاً هنا.
import { readFileSync } from 'node:fs';
const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const errors = [];
const err = (m) => errors.push(m);

const els = read('public/data/elements.json');
const reactions = read('public/data/reactions.json');
const visuals = read('public/data/visuals.json');
const everyday = read('public/data/everyday.json');
const CATS = new Set(['alkali','alkaline','transition','post','metalloid','nonmetal','halogen','noble','lanthanide','actinide','unknown']);

const symbols = new Set();
const cells = new Set();
for (const e of els) {
  if (symbols.has(e.symbol)) err(`رمز مكرر: ${e.symbol}`);
  symbols.add(e.symbol);
  if (!CATS.has(e.cat)) err(`${e.symbol}: فئة غير معروفة (${e.cat})`);
  if (!Array.isArray(e.pos) || e.pos.length !== 2) err(`${e.symbol}: pos غير صالح`);
  else { const k = e.pos.join(','); if (cells.has(k)) err(`${e.symbol}: خلية مشغولة ${k}`); cells.add(k); }
  if (typeof e.mass !== 'number') err(`${e.symbol}: mass مفقودة`);
}
if (els.length !== 118) err(`عدد العناصر ${els.length} بدل 118`);

for (const r of reactions.reactions) {
  for (const s of [r.a, r.b]) if (!symbols.has(s)) err(`تفاعل ${r.result}: عنصر غير موجود ${s}`);
  if (!r.product?.name) err(`تفاعل ${r.result}: product.name مفقود`);
}
for (const g of everyday.groups) for (const s of g.items) if (!symbols.has(s)) err(`everyday/${g.id}: ${s} غير موجود`);
for (const s of Object.keys(everyday.info)) if (!symbols.has(s)) err(`everyday.info: ${s} غير موجود`);
for (const s of Object.keys(visuals.overrides ?? {})) if (!symbols.has(s)) err(`visuals.overrides: ${s} غير موجود`);

if (errors.length) { console.error('✗ ' + errors.join('\n✗ ')); process.exit(1); }
console.log(`✓ البيانات سليمة (${els.length} عنصر، ${reactions.reactions.length} تفاعل)`);
