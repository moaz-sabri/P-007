// تسجيل الـ Service Worker + زر التثبيت + إشعار التحديث + حالة الأوفلاين
const $ = (s) => document.querySelector(s);

function toast(html, actions = []) {
  const t = $('#toast');
  t.innerHTML = `<span>${html}</span>`;
  actions.forEach(([label, fn]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.onclick = () => { t.hidden = true; fn(); };
    t.append(b);
  });
  t.hidden = false;
  if (!actions.length) setTimeout(() => (t.hidden = true), 3000);
}

export function initPWA() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  document.documentElement.classList.toggle('standalone', !!standalone);

  // التثبيت (Android/Chrome/Edge)
  const btn = $('#install');
  let deferred = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferred = e; btn.hidden = false;
  });
  btn.addEventListener('click', async () => {
    if (deferred) {
      deferred.prompt();
      await deferred.userChoice; deferred = null; btn.hidden = true;
    } else {
      toast('على iPhone: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»');
    }
  });
  addEventListener('appinstalled', () => { btn.hidden = true; toast('تم التثبيت ✓'); });

  // iOS ما بيدعم beforeinstallprompt — نعرض الزر كتعليمات
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS && !standalone) btn.hidden = false;

  // أوفلاين
  const net = () => document.documentElement.classList.toggle('offline', !navigator.onLine);
  addEventListener('online', () => { net(); toast('رجع الاتصال'); });
  addEventListener('offline', () => { net(); toast('أنت أوفلاين — التطبيق يعمل من الكاش'); });
  net();

  // Service Worker
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const ask = (w) => toast('نسخة جديدة متوفرة', [['تحديث', () => w.postMessage('skip-waiting')]]);
    if (reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w);
      });
    });
  });
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!reloaded) { reloaded = true; location.reload(); }
  });
}
