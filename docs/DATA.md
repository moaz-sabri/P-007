<div dir="rtl">

# 🗃️ صيغة البيانات

بعد أي تعديل شغّل `npm run check`.

## `public/data/elements.json` — العناصر (118)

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

## `public/data/everyday.json` — المحتوى اليومي

```json
{ "groups": [{ "id": "home", "title": "🏠 موجود في بيتك", "items": ["H","O","Fe"] }],
  "info":   { "Li": ["🔋", "بطارية جوالك"] } }
```

- `info[رمز] = [إيموجي, جملة قصيرة]` — **جملة ≤ 6 كلمات**، بلهجة بسيطة، وتصلح للبحث.
- العنصر بلا `info` يظهر بأيقونة فئته.

## `public/data/reactions.json` — التفاعلات

```json
{ "a": "H", "b": "O", "result": "H2O",
  "equation": "2H₂ + O₂ → 2H₂O", "note": "هيدروجين + أكسجين = ماء",
  "product": { "name": "ماء", "melt": 273.15, "boil": 373.15, "mass": 18.015 },
  "visual": "H2O" }
```

الترتيب `a`/`b` لا يهم. `visual` مفتاح في `visuals.compounds` أو كائن مباشر.

## `public/data/visuals.json` — المرئيات

| المفتاح | الوظيفة |
|---|---|
| `categoryGroup` | يدمج فئات بمجموعة (alkali ← transition) |
| `defaults[مجموعة][حالة]` | اسم المشهد الافتراضي (`solid/liquid/gas`) |
| `overrides[رمز]` | تخصيص عنصر: `{ solid: "pencil", color: "#444", label: "…" }` |
| `compounds[مفتاح]` | نفس الشيء للمركّبات |

أسماء المشاهد المتاحة: انظر `registry` في `src/js/engine/scenes/index.js`.

## ✅ ما يفحصه `npm run check`

رموز غير مكررة · 118 عنصراً · الخلايا غير متداخلة · فئات صحيحة · عناصر التفاعلات والمجموعات موجودة · كل ملف مذكور بـ`sw.js` موجود وكل ملف تشغيل مسجَّل فيه.

</div>
