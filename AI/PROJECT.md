# P-007 — مختبر العناصر (Elements Lab)

## ما هو
جدول دوري تفاعلي للجوال (PWA): أمِل أو هزّ الجوال لتحس بحالات المادة، وادمج عنصرين لترى المركّب. المرحلة الأولى: نموذج في المتصفح فقط.

## النوع
`frontend` — راجع `foundation.json`. البيانات ملفات JSON ثابتة في `public/data/`.

## المجالات
| المجال | الملفات |
|---|---|
| الحالة الفيزيائية والحرارة | `src/js/domain/state.js` (نقي) |
| الحساسات (الجاذبية والهزّ) | `src/js/services/sensors.js` |
| تحميل البيانات | `src/js/repositories/data.js` |
| المشاهد المرئية (Canvas) | `src/js/engine/scenes/*.js` — صنف لكل مشهد، السجل في `index.js` |
| الواجهة | `src/js/ui/{explore,table,card,combine,install}.js` |
| البيانات | `public/data/{elements,reactions,visuals,everyday}.json` — المخطط في `docs/DATA.md` |

## خاص بهذا المشروع
- محتوى البيانات (أسماء العناصر، التفاعلات، الأوصاف) عربي حالياً؛ نصوص الواجهة مترجمة (ar/en). ترجمة البيانات في `docs/ROADMAP.md`.
- المشاهد: لا class fields في الأصناف الفرعية — جهّز كل شيء داخل `init()`.
- لا تخلق كائنات داخل حلقات الرسم؛ نظّف الموارد بـ `destroy()`.
- `#Fe` أو `#H2O:balloon` في الرابط يفتح عنصراً/مشهداً مباشرة (للتجربة).
- التصميم داكن أساساً؛ اللوحة الفاتحة في `src/sass/app.scss`.
