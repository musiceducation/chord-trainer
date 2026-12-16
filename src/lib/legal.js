/** Hosted privacy policy. Same URL as App Store Connect. */
export const PRIVACY_POLICY_URL = 'https://chord-trainer-legal.vercel.app/privacy.html';

/**
 * Apple’s standard EULA. The app does not host a custom terms page.
 * https://developer.apple.com/support/downloads/terms/standard/ (functional link below).
 */
export const TERMS_OF_USE_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

/**
 * Google Play has no Apple-style standard EULA. Android uses Play's user terms
 * for the Terms of Use link. Subscription length, price, and trial stay in the paywall.
 */
export const PLAY_TERMS_URL = 'https://play.google.com/about/play-terms/';

export function termsOfUseUrl(platform) {
  return platform === 'android' ? PLAY_TERMS_URL : TERMS_OF_USE_URL;
}

/** iOS copy stays on the base key. Android uses the same key plus "Android". */
export function storeMessageKey(baseKey, platform) {
  if (platform !== 'android') return baseKey;
  return `${baseKey}Android`;
}
