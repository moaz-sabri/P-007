// زر التثبيت + إشعار التحديث + حالة الأوفلاين — فوق وحدة PWA الموحّدة من Foundation
import { registerPwa } from '../foundation/pwa.js';
import { t } from '../i18n.js';

const $ = (s) => document.querySelector(s);

export function toast(text, actions = []) {
  const box = $('#toast');
  const span = document.createElement('span');
  span.textContent = text;
  box.replaceChildren(span);
  actions.forEach(([label, fn]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.onclick = () => { box.hidden = true; fn(); };
    box.append(b);
  });
  box.hidden = false;
  if (!actions.length) setTimeout(() => (box.hidden = true), 3000);
}

export function initPWA() {
  const pwa = registerPwa({ onUpdate: (update) => toast(t('pwa.updateReady'), [[t('pwa.update'), update]]) });
  const standalone = pwa.isStandalone();
  document.documentElement.classList.toggle('standalone', standalone);

  // التثبيت (Android/Chrome/Edge) — وعلى iOS الزر يعرض التعليمات
  const btn = $('#install');
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  pwa.onInstallable((can) => { btn.hidden = !(can || (isIOS && !standalone)); });
  btn.addEventListener('click', async () => {
    if (pwa.canInstall()) {
      if (await pwa.install()) toast(t('pwa.installed'));
    } else {
      toast(t('pwa.iosHint'));
    }
  });

  // أوفلاين
  const net = () => document.documentElement.classList.toggle('offline', !navigator.onLine);
  addEventListener('online', () => { net(); toast(t('pwa.online')); });
  addEventListener('offline', () => { net(); toast(t('pwa.offline')); });
  net();
}
