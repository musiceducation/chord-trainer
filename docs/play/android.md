# Chord Trainer on Google Play

Android uses the same Capacitor app as iOS. Application id: `com.musiceducation.chordtrainer`. Version name `1.0.7`, version code `18` (the iOS `CURRENT_PROJECT_VERSION`).

Nothing in this repo uploads or submits the app to Google Play.

## SDK

New Play apps must target Android 16 (API 36) as of 31 August 2026. `android/variables.gradle` sets `minSdkVersion` 24, `compileSdkVersion` 36, and `targetSdkVersion` 36. minSdk 24 matches `@capgo/native-purchases`, whose Android library declares 24.

Capacitor stays on 7.6.8 so the iOS project and the StoreKit purchase patch are unchanged. Capacitor 7’s own Android library still defaults to compile SDK 35. The app module is the one Play reads, and that module targets 36. Android Gradle Plugin is 8.13.0 with Gradle 8.13, which can compile API 36.

## Signing

There is no Play upload key in the repo. `android/keystore.properties`, `*.keystore`, and `*.jks` are gitignored.

Release builds look for `android/keystore.properties`:

```
storeFile=upload-keystore.jks
storePassword=...
keyAlias=upload
keyPassword=...
```

`storeFile` is relative to the `android/` directory. If that file is absent, the release APK and AAB are signed with the debug keystore so a binary can still be produced. Play Console will reject a debug-signed bundle. Generate an upload key locally, then opt into Play App Signing. Do not commit the keystore or the passwords.

## In-app review

The soft “Enjoying Chord Trainer?” gate is unchanged. On Android, `@capacitor-community/in-app-review` calls the Play In-App Review API (`com.google.android.play:review`). Play may still decline to show the sheet. The app does not open a store listing as a fallback.

## Purchases

`@capgo/native-purchases` 7.19.3 stays pinned. iOS still uses the patched StoreKit purchase call. Android uses that plugin’s Google Play Billing client (Billing Library 8.3.0). The manifest includes `com.android.vending.BILLING`.

Product ids are the existing ones. The app does not invent ids or prices.

| Role | Product id | Play type |
| --- | --- | --- |
| Pro Monthly | `com.musiceducation.chordtrainer.pro.monthly` | Subscription |
| Legacy Pro | `com.musiceducation.chordtrainer.pro` | One-time, restore only |
| Support (Small) | `com.musiceducation.chordtrainer.support.small` | Consumable |
| Support (Large) | `com.musiceducation.chordtrainer.support.large` | Consumable |

Play Console has to create those products before a purchase can succeed. Until Play returns a price, Subscribe stays disabled and the paywall offers Try again. That is the same gate as a missing App Store product.

On Android the plugin reports the subscription id in `planIdentifier` and the base plan id in `identifier`. The app stores that base plan id from the catalog response and passes it back as `planIdentifier` on purchase. It never substitutes a base plan id of its own. A Subscribe tap before that catalog load is treated as product unavailable.

Plugin 7.19.3 does not accept an offer token. For a subscription it purchases the first Play offer whose base plan id matches. A free-trial offer and the paid base offer share a base plan, so which one is charged depends on the order Play returns. The paywall prefers a non-zero price string when both rows are present, so the displayed price is the paid phase rather than “Free”. Create one monthly base plan and a 7-day free introductory offer in Play Console if the trial should match iOS. Confirm in a license-test account which offer the sheet shows.

Play Billing’s purchase query returns current subscriptions and does not include an expiration date in this plugin version. A subscription that Play still returns is treated as active. When it expires, Play omits it and Pro turns off on the next check. Pending purchases (`purchaseState` 2) do not unlock Pro.

Support consumables are consumed and unlock nothing. Restore reads Play purchases only.

## What does not carry over from iOS

- An App Store subscription or the legacy non-consumable does not unlock Pro on Android. Play and the App Store do not share receipts. There is no server to link them.
- The legacy product id is honored only if that one-time product exists on Play and this Google account owns it. The app does not offer it as a new purchase; Subscribe buys Pro Monthly.
- Terms of Use on Android open Google Play’s terms (`https://play.google.com/about/play-terms/`). iOS still opens Apple’s standard EULA. The privacy policy URL is unchanged.
- Cancel-subscription copy on Android points at Google Play → Payments & subscriptions. iOS copy still says Apple ID → Subscriptions.
- Portrait is requested. Android 16 can ignore that lock on large screens (smallest width ≥ 600dp). The layout already uses the viewport height, so a tablet that rotates still shows the same practice UI.
- No App Tracking, Sign in with Apple, or StoreKit configuration file. Those are iOS-only and the Android app does not need them.

## Practice

Recognition, ear training, progressions, lookup, and stats are the same React app inside the WebView. Piano playback uses Web Audio, which Android System WebView supports. The service worker stays off on every native build, including Android. This repo’s checks are unit tests plus a release Gradle build. They do not replace a Play license test on a device.
