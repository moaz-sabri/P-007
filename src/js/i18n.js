// Translations: src/i18n/<lang>.json, wired through the Foundation module.
// Element, reaction and scene texts are data (public/data/*.json) and are Arabic for now (docs/ROADMAP.md).
import { createI18n } from './foundation/i18n.js';
import ar from '../i18n/ar.json' with { type: 'json' };
import en from '../i18n/en.json' with { type: 'json' };

export const i18n = createI18n({ messages: { ar, en }, defaultLang: 'ar', fallback: 'en', storageKey: 'p007.lang' });
export const { t } = i18n;
