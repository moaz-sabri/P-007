// Install button, update notice and offline state — on the shared Foundation PWA module and toast.
import { registerPwa } from '../foundation/pwa.js';
import { toast } from '../foundation/ui/components.js';
import { t } from '../i18n.js';

const $ = (s) => document.querySelector(s);

export function initPWA() {
  const pwa = registerPwa({ onUpdate: (update) => toast(t('pwa.updateReady'), { action: [t('pwa.update'), update] }) });
  const standalone = pwa.isStandalone();
  document.documentElement.classList.toggle('standalone', standalone);

  // Install (Android/Chrome/Edge); on iOS the button shows the instructions.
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

  const net = () => document.documentElement.classList.toggle('offline', !navigator.onLine);
  addEventListener('online', () => { net(); toast(t('pwa.online')); });
  addEventListener('offline', () => { net(); toast(t('pwa.offline')); });
  net();
}
