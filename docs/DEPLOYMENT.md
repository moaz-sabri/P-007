<div dir="rtl">

# 🚢 النشر

الموقع ثابت بالكامل: ارفع المجلد كما هو. **يجب HTTPS** (للحساسات وPWA).

## قبل كل نشر

```bash
npm run check          # يتحقق من البيانات وقائمة الكاش
# ارفع VERSION في sw.js (v2 → v3)
```

## GitHub Pages

Settings ← Pages ← Branch `main` / root. الروابط نسبية (`./`) فتعمل تحت مسار فرعي.

## Netlify / Cloudflare Pages

Build command: *فارغ* · Publish directory: `.`

## Nginx

```nginx
server {
  listen 443 ssl http2;
  root /var/www/elements-lab;
  index index.html;
  types { application/manifest+json webmanifest; }

  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header Referrer-Policy "no-referrer" always;

  location = /sw.js { add_header Cache-Control "no-cache"; }
  location /icons/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
}
```

⚠️ لا تُكاشِ `sw.js` طويلاً، وإلا لن تصل التحديثات للمستخدمين.

## التحقق بعد النشر

1. Chrome DevTools ← Application ← Manifest: لا أخطاء، والأيقونات تظهر.
2. Service Workers: الحالة *activated*.
3. Lighthouse ← PWA/Installable ✓.
4. وضع الطيران ← أعد التحميل ← يعمل.
5. الجوال: التثبيت + الحساسات.

</div>
