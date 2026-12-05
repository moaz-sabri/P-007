# البنية — Elements Lab

## الطبقات

`ui → services → repositories`، و`domain` نقي بلا I/O (Foundation Standard).

| الطبقة | الملفات | الدور |
|---|---|---|
| domain | `src/js/domain/state.js` | الحالة الفيزيائية والحرارة (كلفن)، الانصهار والغليان والتسامي |
| services | `src/js/services/sensors.js` | الجاذبية والهز من DeviceMotion، والسحب كبديل |
| repositories | `src/js/repositories/data.js` | تحميل `public/data/*.json` |
| engine | `src/js/engine/scenes/*.js` | مشاهد Canvas: صنف لكل مشهد، السجل في `index.js` |
| ui | `src/js/ui/{explore,table,card,combine,install}.js` | الاستكشاف، الجدول، بطاقة العنصر، شريط الدمج |

## البيانات

ملفات JSON ثابتة في `public/data/`: `elements.json` (118 عنصراً)، `reactions.json` (تفاعلات + جزيئات ثنائية)، `visuals.json` (المشهد لكل عنصر)، `everyday.json` (مجموعات «في حياتك»). `npm run check` يتحقق من سلامتها (`scripts/check.project.mjs`). محلياً: `p007.view` و`p007.lang` و`p007.theme` فقط.

## الإضافات

- **مشاهد Canvas** (`src/js/engine/scenes`): ألوان فئات العناصر ألوان بيانات (مسموحة في Foundation).
- **حساسات الجوال**: DeviceMotion مع إذن iOS، والسحب على الكمبيوتر.

## تفاصيل

### ARCHITECTURE.md

<div dir="rtl">

# 🏗️ البنية والتصميم

#### المبادئ

1. **بناء Foundation الموحّد** (esbuild + sass) و`npm run dev` يعيد البناء عند كل تعديل. لا اعتماديات تشغيل.
2. **البيانات منفصلة عن الكود**: كل محتوى علمي بـ`public/data/*.json`؛ إضافة عنصر/تفاعل لا تحتاج برمجة.
3. **الجوال أولاً**: التصميم يبدأ من شاشة 360px ويتوسّع.
4. **الوصولية**: أزرار حقيقية، `aria-label`، احترام `prefers-reduced-motion`، مناطق لمس ≥ 32px.
5. **تدهور لطيف**: لا حساسات ← السحب؛ لا SW ← يعمل كموقع عادي؛ مشهد فاشل ← `Placeholder`.

#### مخطط التدفق

```
index.html ─▶ main.js ──repositories/data.js──▶ public/data/*.json
                │
                ├─▶ explore.js   (وضع الاستكشاف)
                ├─▶ table.js     (الجدول الكامل)       ──click──┐
                ├─▶ combine.js   (خانتا الدمج) ──result──┐       │
                └─▶ card.js  ◀───────────────────────────┴───────┘
                        │ open(entity)
                        ▼
                  scenes/Stage.js ─▶ scenes/index.js (registry + resolveVisual)
                        │                    │
                  state.js (stateAt)    Scene subclasses
                        ▲                    ▲
                  sensors.js (gravity, shake) ┘
```

#### الوحدات

| الملف | المسؤولية |
|---|---|
| `main.js` | تحميل JSON، ربط الوحدات، التبديل بين الوضعين، البحث/الفلترة، الروابط المباشرة (`#Fe`). |
| `explore.js` | عنصر اليوم (يُشتق من `Date.now()/يوم`)، المجموعات، نتائج البحث. |
| `table.js` | شبكة CSS 18 عموداً من `pos`، التظليل `dim` للفلترة، وسيلة الإيضاح. |
| `card.js` | واجهة البطاقة: سلايدر الحرارة، النصوص، ربط `Stage`. |
| `combine.js` | منطق الدمج ورسائل الخطأ والاقتراحات، وبناء المركّب `buildCompound`. |
| `state.js` | **دوال نقية**: `stateAt(e, T)`, `meltTarget`, `boilTarget`, تحويل السلايدر ↔ كلفن. |
| `sensors.js` | `gravity {x,y}` موحّدة، `onShake`، إذن iOS، بديل السحب. |
| `pwa.js` | تسجيل SW، `beforeinstallprompt`، إشعار التحديث، حالة الأوفلاين. |
| `scenes/*` | كل مشهد صنف يرث `Scene` (انظر [SCENES.md](SCENES.md)). |

#### نقاط تصميم مهمة

- **الجدول LTR داخل صفحة RTL**: الجدول الدوري اتجاهه عالمي، لذا `#table-wrap` بـ`dir="ltr"`. على الجوال (`max-width: 719px`) يُحسب حجم الخلية من `100vw` فيتّسع دون تمرير.
- **الحرارة بالكلفن داخلياً**، وتُعرض بالمئوي (`toC`). السلايدر غير خطي (`v²`) لدقة أكبر عند الحرارات المنخفضة.
- **التسامي** (`boil ≤ melt`، مثل C وAs): صلب ← غاز مباشرة.
- **حالة مجهولة** (`melt == null`): تُعامل صلباً.
- **اختيار المشهد** `resolveVisual` بالأولوية: `force` ← تخصيص الكيان ← افتراضي المجموعة ← `ingot`.
- **الغاز**: يرتفع أو ينزل بمقارنة `mass` بكتلة الهواء (`AIR_MASS ≈ 29`).
- **حقول الأصناف الفرعية للمشاهد**: لا تستعمل class fields؛ جهّز كل شيء داخل `init()` لأن الباني الأب يستدعيه قبل تهيئة الحقول فتُمسح القيم.

#### PWA والكاش

الـ Service Worker موحّد من Foundation (`src/js/foundation/sw.js`)، ويكتبه `scripts/build.mjs` مع قائمة **كل** ملفات `dist/` وبصمة المحتوى — لا قائمة يدوية ولا رقم إصدار.

| الطلب | الاستراتيجية |
|---|---|
| تنقّل (HTML) | شبكة أولاً ← كاش عند الفشل |
| بقية الملفات (ومنها `data/*`) | كاش أولاً ثم شبكة |

- عند وجود SW جديد يُعرض إشعار؛ زر «تحديث» يطبّقه وتُعاد الصفحة (`src/js/ui/install.js`).

#### الأمان والخصوصية

لا حسابات، لا تتبّع، لا طلبات لطرف ثالث. الوحيد المخزَّن محلياً: آخر وضع عرض (`p007.view`)، واللغة والمظهر (`p007.lang`, `p007.theme`).

</div>

### DATA.md

<div dir="rtl">

# 🗃️ صيغة البيانات

بعد أي تعديل شغّل `npm run check`.

#### `public/data/elements.json` — العناصر (118)

```json
{ "z": 26, "symbol": "Fe", "name": "حديد", "cat": "transition",
  "melt": 1811.0, "boil": 3134.0, "mass": 55.845, "pos": [8, 4] }
```

| الحقل | الوصف |
|---|---|
| `z` | العدد الذري |
| `symbol` | الرمز (فريد) |
| `name` | الاسم بالعربية |
| `cat` | `alkali alkaline transition post metalloid nonmetal halogen noble lanthanide actinide unknown` |
| `melt`, `boil` | كلفن عند ضغط جوي؛ `null` إن كانت مجهولة. `boil ≤ melt` ⇒ تسامي |
| `mass` | الكتلة الذرية (تحدد صعود الغاز/نزوله) |
| `pos` | `[عمود 1–18, صف 1–9]` (الصفان 8–9 للّانثانيدات/الأكتينيدات) |

#### `public/data/everyday.json` — المحتوى اليومي

```json
{ "groups": [{ "id": "home", "title": "🏠 موجود في بيتك", "items": ["H","O","Fe"] }],
  "info":   { "Li": ["🔋", "بطارية جوالك"] } }
```

- `info[رمز] = [إيموجي, جملة قصيرة]` — **جملة ≤ 6 كلمات**، بلهجة بسيطة، وتصلح للبحث.
- العنصر بلا `info` يظهر بأيقونة فئته.

#### `public/data/reactions.json` — التفاعلات

```json
{ "a": "H", "b": "O", "result": "H2O",
  "equation": "2H₂ + O₂ → 2H₂O", "note": "هيدروجين + أكسجين = ماء",
  "product": { "name": "ماء", "melt": 273.15, "boil": 373.15, "mass": 18.015 },
  "visual": "H2O" }
```

الترتيب `a`/`b` لا يهم. `visual` مفتاح في `visuals.compounds` أو كائن مباشر.

#### `public/data/visuals.json` — المرئيات

| المفتاح | الوظيفة |
|---|---|
| `categoryGroup` | يدمج فئات بمجموعة (alkali ← transition) |
| `defaults[مجموعة][حالة]` | اسم المشهد الافتراضي (`solid/liquid/gas`) |
| `overrides[رمز]` | تخصيص عنصر: `{ solid: "pencil", color: "#444", label: "…" }` |
| `compounds[مفتاح]` | نفس الشيء للمركّبات |

أسماء المشاهد المتاحة: انظر `registry` في `src/js/engine/scenes/index.js`.

#### ✅ ما يفحصه `npm run check`

رموز غير مكررة · 118 عنصراً · الخلايا غير متداخلة · فئات صحيحة · عناصر التفاعلات والمجموعات موجودة · كل ملف مذكور بـ`sw.js` موجود وكل ملف تشغيل مسجَّل فيه.

</div>
