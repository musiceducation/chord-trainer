import { describe, it, expect } from 'vitest';
import {
  DEFAULT_LANG,
  LANG_KEY,
  LANGUAGES,
  STRINGS,
  applyDocumentLang,
  htmlLangFor,
  isSupportedLang,
  loadLang,
  resolveInitialLang,
  saveLang,
  t,
} from '../lib/i18n.js';

class MemoryStorage {
  constructor() { this.store = {}; }
  getItem(k) { return this.store[k] ?? null; }
  setItem(k, v) { this.store[k] = v; }
}

describe('i18n', () => {
  it('defaults to English', () => {
    expect(DEFAULT_LANG).toBe('en');
    expect(t('en', 'tab.test')).toBe('Identify');
    expect(t('en', 'tab.lookup')).toBe('Lookup');
    expect(t('en', 'settings.language')).toBe('Language');
    expect(t('en', 'identify.inversions')).toBe('Inversions');
    expect(t('zh-Hant', 'identify.inversions')).toBe('轉位');
    expect(t('zh-Hant', 'listen.selectAll')).toBe('全選');
    expect(t('zh-Hant', 'guide.oneLiner.test')).toBe('看和弦名稱 → 在鋼琴上彈出');
    expect(t('zh-Hant', 'settings.language')).toBe('語言');
  });

  it('translates Traditional and Simplified Chinese', () => {
    expect(t('zh-Hant', 'tab.test')).toBe('辨識');
    expect(t('zh-Hans', 'tab.test')).toBe('识别');
    expect(t('zh-Hant', 'tab.ear')).toBe('聽彈');
    expect(t('zh-Hans', 'tab.ear')).toBe('听弹');
    expect(t('zh-Hant', 'tab.listen')).toBe('辨型');
    expect(t('zh-Hans', 'tab.listen')).toBe('辨型');
    expect(t('zh-Hant', 'tab.abrsm')).toBe('級數');
    expect(t('zh-Hans', 'tab.abrsm')).toBe('级数');
    expect(t('zh-Hant', 'tab.progression')).toBe('進行');
    expect(t('zh-Hans', 'tab.progression')).toBe('进行');
    expect(t('zh-Hant', 'tab.lookup')).toBe('查詢');
    expect(t('zh-Hans', 'tab.lookup')).toBe('查询');
    expect(t('zh-Hant', 'tab.stats')).toBe('統計');
    expect(t('zh-Hans', 'tab.stats')).toBe('统计');
    expect(t('zh-Hant', 'stats.resetConfirm')).toBe('重設');
    expect(t('zh-Hans', 'stats.resetConfirm')).toBe('重置');
  });

  it('interpolates variables and falls back to English', () => {
    expect(t('en', 'live.correctNamed', { name: 'Cmaj7' })).toBe('Correct: Cmaj7');
    expect(t('zh-Hant', 'progression.chordN', { n: 2 })).toBe('第 2 個和弦');
    expect(t('unknown', 'tab.stats')).toBe('Stats');
    expect(t('en', 'missing.key')).toBe('missing.key');
  });

  it('keeps the same keys across languages', () => {
    const enKeys = Object.keys(STRINGS.en).sort();
    for (const lang of LANGUAGES) {
      expect(Object.keys(STRINGS[lang.id]).sort()).toEqual(enKeys);
    }
  });

  it('has no Beginner guide or Beginner 5 copy', () => {
    const banned = /beginner|新手|入門|入门/i;
    for (const lang of LANGUAGES) {
      for (const [key, value] of Object.entries(STRINGS[lang.id])) {
        expect(key, key).not.toMatch(/^pack\.|^onboarding\.|beginner/i);
        expect(String(value), `${lang.id}:${key}`).not.toMatch(/Beginner 5|新手 5/);
        expect(String(value), `${lang.id}:${key}`).not.toMatch(banned);
      }
    }
  });

  it('allows real StoreKit IAP keys and still bans unpaid tip wording', () => {
    const banned = /tip|donate|donation|小費|小费|內購|内购/i;
    const required = [
      'pro.name',
      'pro.buy',
      'pro.unlocked',
      'pro.restore',
      'pro.paywallTitle',
      'pro.subscriptionTitle',
      'pro.subscriptionLength',
      'pro.pricePeriod',
      'pro.paywallBody',
      'pro.privacy',
      'pro.terms',
      'pro.priceUnavailable',
      'iap.productUnavailable',
      'iap.retry',
      'pro.trialActive',
      'pro.trialEnded',
      'pro.trialOffer',
      'settings.pianoSound',
      'sound.acoustic',
      'sound.electric',
      'support.section',
      'support.disclaimer',
      'support.small',
      'support.large',
      'iap.unavailable',
      'iap.thanks',
      'iap.restoreNone',
      'ramp.proNudge',
      'stats.fullLocked',
    ];
    for (const lang of LANGUAGES) {
      for (const key of required) {
        expect(STRINGS[lang.id][key], `${lang.id}:${key}`).toBeTruthy();
      }
      expect(STRINGS[lang.id]['settings.support']).toBeUndefined();
      for (const [key, value] of Object.entries(STRINGS[lang.id])) {
        expect(value, `${lang.id}:${key}`).not.toMatch(banned);
      }
    }
    expect(STRINGS.en['support.disclaimer']).toMatch(/unlocks no features/i);
    expect(STRINGS['zh-Hant']['support.disclaimer']).toMatch(/不會解鎖/);
    expect(STRINGS.en['pro.paywallBody']).toMatch(/All modes are free/);
    expect(STRINGS.en['pro.paywallBody']).toMatch(/\$4\.99 removes ads/);
    expect(STRINGS.en['pro.paywallBody']).not.toMatch(/progression/i);
    expect(STRINGS.en['pro.subscriptionLength']).toMatch(/one-time/i);
    expect(STRINGS.en['pro.subscriptionLength']).not.toMatch(/month|auto-renew/i);
    expect(STRINGS.en['pro.adFree']).toBe('Ad-free');
    expect(STRINGS['zh-Hant']['pro.adFree']).toMatch(/無廣告/);
    expect(STRINGS['zh-Hans']['pro.adFree']).toMatch(/无广告/);
    expect(STRINGS.en['pro.subscriptionTitle']).toBe('Ad-free');
    expect(STRINGS.en['pro.terms']).toMatch(/EULA/);
    expect(STRINGS['zh-Hant']['pro.paywallBody']).toMatch(/所有模式免費/);
    expect(STRINGS['zh-Hant']['pro.paywallBody']).not.toMatch(/和弦進行/);
    expect(STRINGS['zh-Hans']['pro.paywallBody']).toMatch(/所有模式免费/);
    expect(STRINGS['zh-Hans']['pro.paywallBody']).not.toMatch(/和弦进行/);
    expect(STRINGS.en['sound.electricBright']).toBeTruthy();
    expect(STRINGS.en['sound.organ']).toBeTruthy();
    expect(STRINGS['zh-Hans']['support.disclaimer']).toBe(STRINGS['zh-Hant']['support.disclaimer']);
    for (const lang of LANGUAGES) {
      for (const [key, value] of Object.entries(STRINGS[lang.id])) {
        if (key.startsWith('pro.') || key.startsWith('iap.')) {
          expect(value, `${lang.id}:${key}`).not.toMatch(/6\.99|9\.99/);
          if (key !== 'pro.paywallBody') {
            expect(value, `${lang.id}:${key}`).not.toMatch(/\$|0\.99|4\.99/);
          }
        }
      }
    }
  });

  it('loads, saves, and rejects unsupported languages', () => {
    const storage = new MemoryStorage();
    expect(loadLang(storage)).toBe('en');
    expect(saveLang('zh-Hant', storage)).toBe(true);
    expect(loadLang(storage)).toBe('zh-Hant');
    expect(saveLang('zh-Hans', storage)).toBe(true);
    expect(loadLang(storage)).toBe('zh-Hans');
    expect(saveLang('fr', storage)).toBe(false);
    expect(isSupportedLang('en')).toBe(true);
    expect(isSupportedLang('ja')).toBe(false);
    expect(htmlLangFor('zh-Hans')).toBe('zh-Hans');
    expect(htmlLangFor('nope')).toBe('en');
    expect(LANGUAGES.map((lang) => lang.id)).toEqual(['en', 'zh-Hant', 'zh-Hans']);
  });

  it('opens in English on first launch even when the device prefers Chinese', () => {
    const storage = new MemoryStorage();
    const deviceLanguages = ['zh-TW', 'zh-Hant', 'zh-HK', 'zh-CN', 'zh-Hans', 'en-US'];
    expect(storage.getItem(LANG_KEY)).toBeNull();
    expect(resolveInitialLang(deviceLanguages)).toBe('en');
    const lang = loadLang(storage, deviceLanguages);
    expect(lang).toBe('en');
    expect(storage.getItem(LANG_KEY)).toBeNull();
    expect(t(lang, 'tab.test')).toBe('Identify');
    expect(t(lang, 'tab.ear')).toBe('Play back');
    expect(t(lang, 'tab.listen')).toBe('Quality');
    expect(t(lang, 'tab.abrsm')).toBe('Roman');
    expect(t(lang, 'tab.progression')).toBe('Progression');
    expect(t(lang, 'tab.lookup')).toBe('Lookup');
    expect(t(lang, 'tab.stats')).toBe('Stats');
    expect(t(lang, 'settings.language')).toBe('Language');
    storage.setItem(LANG_KEY, 'zh-TW');
    expect(loadLang(storage, ['zh-Hant', 'zh-TW'])).toBe('en');
    storage.setItem(LANG_KEY, '');
    expect(loadLang(storage, ['zh-Hant'])).toBe('en');
    expect(loadLang(null, ['zh-Hant'])).toBe('en');
  });

  it('keeps a saved Chinese preference over the device language', () => {
    const storage = new MemoryStorage();
    expect(saveLang('zh-Hant', storage)).toBe(true);
    expect(loadLang(storage, ['en-US', 'en'])).toBe('zh-Hant');
    expect(t(loadLang(storage, ['en']), 'tab.test')).toBe('辨識');
    expect(saveLang('zh-Hans', storage)).toBe(true);
    expect(loadLang(storage, ['zh-Hant', 'en'])).toBe('zh-Hans');
    expect(t(loadLang(storage, ['en']), 'tab.test')).toBe('识别');
  });

  it('applies the html lang attribute', () => {
    const el = { lang: 'zh-Hant' };
    applyDocumentLang('en', { documentElement: el });
    expect(el.lang).toBe('en');
    applyDocumentLang('zh-Hant', { documentElement: el });
    expect(el.lang).toBe('zh-Hant');
  });

  it('keeps Traditional Chinese in written Chinese, not Cantonese colloquial', () => {
    const colloquial = /[咗嚟嘅冇唔喺嗰啲啱嘞囉咩佢哋畀俾睇喇嘢吖啫噉咁吔喎]/;
    const bannedPhrases = ['多謝', '好嘢', '高手在線', '再玩', '仲欠', '彈出嚟', '點一下', '開音'];
    for (const [key, value] of Object.entries(STRINGS['zh-Hant'])) {
      expect(value, key).not.toMatch(colloquial);
      for (const phrase of bannedPhrases) {
        expect(value, `${key} contains ${phrase}`).not.toContain(phrase);
      }
    }
    expect(t('zh-Hant', 'live.wrongExtra', { extra: 'F' })).toBe('多了：F');
    expect(t('zh-Hant', 'live.wrongMissing', { missing: 'G' })).toBe('尚缺：G');
    expect(STRINGS.en['guide.oneLiner.ear']).toBeUndefined();
    expect(STRINGS['zh-Hant']['guide.oneLiner.ear']).toBeUndefined();
    expect(STRINGS['zh-Hans']['guide.oneLiner.ear']).toBeUndefined();
    expect(t('zh-Hant', 'listen.selectAll')).toBe('全選');
    expect(t('zh-Hant', 'iap.thanks')).toBe('感謝！');
    expect(t('en', 'guide.oneLiner.test')).toBe('Read the name → play it on the piano');
  });
});
