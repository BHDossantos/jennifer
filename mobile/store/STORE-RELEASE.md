# Jennifer store release: listing text and screenshots

Everything a store listing needs lives in this folder, so it can be pushed with one
command per platform instead of typed into App Store Connect and Play Console.

| What | Where |
|---|---|
| App Store listing text, categories, copyright, age-rating answers | `store.config.json` (EAS Metadata; `eas.json` → `submit.production.ios.metadataPath`) |
| Google Play listing text | `fastlane/metadata/android/en-US/` (fastlane supply layout) |
| Screenshots | made by `.github/workflows/store-screenshots.yml`, downloaded as artifacts |
| Push script | `push-store.sh` |

Privacy policy and support pages are served by the Jennifer server at `/privacy` and
`/support` (`src/api/legal.ts`). Set `JENNIFER_CONTACT_EMAIL` in Render first; until
then the pages say that no contact email is set.

## 1. Make the screenshots (no secrets needed)

GitHub → Actions → **Store screenshots** → Run workflow (it also runs on pull requests
that touch `mobile/store/**`). It builds the real app with generic sample data
(`EXPO_PUBLIC_STORE_SCREENSHOTS=1`, see `lib/storeScreenshots.ts`; never set in
`eas.json`, enforced by `npm run check:config` and `test/config.test.mjs`) and saves:

- `store-screenshots-ios`: `ios-6.9/` (1320×2868), `ios-6.5/` (1284×2778), `ipad-13/` (2064×2752)
- `store-screenshots-android`: `play-phone/` (1080×1920), `play-feature-graphic.png` (1024×500)

```sh
gh run download <run-id> -n store-screenshots-ios -D shots
gh run download <run-id> -n store-screenshots-android -D shots
```

## 2. One-time setup (owner only)

- **iOS:** an App Store Connect API key (App Store Connect → Users and Access →
  Integrations → App Store Connect API, role App Manager). Save it as a fastlane key
  file `{"key_id","issuer_id","key","in_house":false}` outside the repo. Also have an
  Expo token (`EXPO_TOKEN`) and fastlane installed (`brew install fastlane`).
- **Android:** a Google Play service account with access to the Jennifer app
  (Play Console → Users and permissions), JSON key saved outside the repo. The first
  app bundle must already have been uploaded once (Google's API can't edit a listing
  before that).

No key ever goes into this repository.

## 3. Push (one command per platform)

```sh
cd mobile
ASC_API_KEY_JSON=~/keys/asc-jennifer.json EXPO_TOKEN=... bash store/push-store.sh ios ../shots
PLAY_JSON_KEY=~/keys/play-jennifer.json bash store/push-store.sh android ../shots
```

`ios` runs `eas metadata:push` (text, categories, age rating) and `fastlane deliver`
(screenshots only, into the version being prepared). `android` runs `fastlane supply`
(text, screenshots, feature graphic). Neither builds, submits for review or releases
anything. If `eas metadata:push` asks for an Apple ID sign-in, sign in once
interactively; the API-key path for metadata was not tested.

Builds go through the existing paths: **Jennifer Mobile Release** (GitHub) or
`mobile/.eas/workflows/create-production-builds.yml` (Expo, sends iOS builds to
TestFlight). Merging this folder into the default branch triggers that Expo workflow.
