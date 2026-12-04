// بيانات المختبر: ملفات JSON ثابتة في public/data (تُخزَّن للعمل دون إنترنت عبر الـ Service Worker)
const loadJSON = (url) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r.json();
  });

export async function loadLabData() {
  const [elements, visuals, reactions, everyday] = await Promise.all([
    loadJSON('data/elements.json'),
    loadJSON('data/visuals.json'),
    loadJSON('data/reactions.json'),
    loadJSON('data/everyday.json'),
  ]);
  return { elements, visuals, reactions, everyday };
}
