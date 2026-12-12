<!-- Managed by Foundation — identical in every frontend project. -->
# النشر — Elements Lab

التطبيق بعد البناء ملفات ثابتة: لا قاعدة بيانات ولا خادم تطبيقات.

## محلياً
```bash
npm install
npm run dev            # بناء + مراقبة + http://127.0.0.1:8007
```

## Docker
```bash
docker compose up -d               # node-007 يبني مرة ثم يتوقف، web-007 (nginx) يقدّم dist/
docker compose run --rm node-007 node scripts/serve.mjs --no-server   # مراقبة وإعادة بناء أثناء التطوير
docker compose logs -f
docker compose down
```

## النشر من GitHub إلى VPS
الدمج في الفرع الرئيسي ينشر وحده بعد نجاح CI. يدوياً: **Actions ← Deploy ← Run workflow** ← `check` (يفحص فقط) أو `deploy` أو `rollback` (يعيد ما قبل آخر نشر).

| السر | القيمة |
|---|---|
| `VPS_HOST` · `VPS_PORT` | عنوان الخادم فقط، ومنفذ SSH |
| `VPS_USER` | مستخدم الموقع (مالك ملفاته) |
| `VPS_SSH_KEY` | المفتاح الخاص كاملاً بلا كلمة سر؛ نصفه العام في `~/.ssh/authorized_keys` لمستخدم الموقع |
| `VPS_KNOWN_HOSTS` | ناتج `ssh-keyscan -p PORT HOST` |
| `DEPLOY_PATH` | **جذر الويب** نفسه، مثل `/home/USER/htdocs/example.com`: محتويات `dist/` توضع فيه مباشرة |

- **أي نسخة تعمل الآن؟** `https://example.com/health.json`: ‏`release` يتغيّر مع كل نشر.
- يُستبدل ما في الحزمة فقط، وأي ملف آخر يبقى. القديم (آخر 5) في `~/.deploy/` خارج الويب.
- الإيقاف: المتغيّر `AUTO_DEPLOY` = `false`، أو `[skip deploy]` في رسالة الـ commit.

## استضافة ثابتة
للرفع كملف واحد: `npm run package` ← `release/elements-lab-<الوقت>.zip` (محتويات `dist/`).

```bash
npm ci && npm run check && npm test && npm run build
```
ارفع محتويات `dist/` إلى أي استضافة ثابتة (nginx، Apache، GitHub Pages، Cloudflare Pages)، ويعمل داخل مجلد فرعي.

- **التجربة على الموبايل** (كاميرا، تثبيت) تحتاج HTTPS: `npm run dev` ثم نفق، مثل `cloudflared tunnel --url http://127.0.0.1:8007 --http-host-header 127.0.0.1`.
- **HTTPS** إلزامي للتثبيت والعمل دون إنترنت (خارج localhost).
- `sw.js` و`index.html` و`manifest.webmanifest` بدون تخزين طويل؛ ملفات `assets/` تحمل `?v=` وتُخزَّن سنة.
- إعداد nginx الجاهز مع ترويسات الأمان و CSP: `docker/nginx/default.conf`.
