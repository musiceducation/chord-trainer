# Chord Trainer

Interactive chord recognition and ear training for web, iPhone, iPad, and Android.

- **Repo:** [musiceducation/chord-trainer](https://github.com/musiceducation/chord-trainer)
- **Web:** [chord-trainer-roan.vercel.app](https://chord-trainer-roan.vercel.app)

## Features

- **Recognition mode** — read a chord name, play it on the piano
- **Ear training** — listen and reproduce chords
- **Progressions** — hear a diatonic progression and identify I–VII
- **Difficulty levels** — triads free; Sevenths, Extended, and Mix with Pro
- **Progressions** — chord progressions with Pro
- **On-device stats** — today and recent stats free; full history with Pro
- **Offline-first** — PWA + Capacitor iOS and Android, no account required
- **Chord Trainer Pro** — optional subscription on iOS and Android
- **Support the developer** — optional consumable purchases that unlock no features

## Piano sound

Chords and keys play a mezzo-forte layer of Salamander Grand Piano V3
(Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)).
Samples are trimmed and bundled under `public/audio/piano/`. Details:
[docs/piano-audio.md](docs/piano-audio.md).

## Development

```bash
npm install
npm run dev        # web dev server
npm test           # unit tests
npm run build      # production bundle
npm run cap:sync   # build + sync to iOS
npm run cap:open   # open Xcode
npm run cap:sync:android  # build + sync to Android
```

## iOS / App Store

- Bundle ID: `com.musiceducation.chordtrainer`
- Xcode workspace: `ios/App/App.xcworkspace`
- Submission docs: `docs/app-store/`
- Assets: `resources/`

See [submission checklist](docs/app-store/submission-checklist.md) for full release steps.

## Android / Google Play

- Application id: `com.musiceducation.chordtrainer`
- Project: `android/`
- Version: `1.0.7` (`versionCode` 18), matching the iOS build
- Play notes: [docs/play/android.md](docs/play/android.md)

`npm run cap:sync:android` builds the web app and copies it into the Android project. A release bundle needs the Android SDK and a Play upload keystore that stays out of git. Without that keystore the release build is signed with the debug key.

## Project structure

```
src/
  App.jsx              Main shell
  components/          UI modes and piano
  hooks/               Audio and timers
  lib/                 Chords, stats, constants
  test/                Vitest unit tests
ios/                   Capacitor iOS project
android/               Capacitor Android project
docs/app-store/        Metadata, privacy, support pages
public/                PWA manifest, icons, service worker
```

## License

Private — all rights reserved.
