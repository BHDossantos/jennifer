#!/usr/bin/env bash
# Push store listing text and screenshots. Run from mobile/ once the store keys exist.
#
#   bash store/push-store.sh ios     <screenshots-dir>
#   bash store/push-store.sh android <screenshots-dir>
#
# <screenshots-dir> is the unzipped "store-screenshots-ios" / "store-screenshots-android"
# artifact of the Store screenshots workflow (folders ios-6.9, ios-6.5, ipad-13, play-phone).
#
# iOS needs:     EXPO_TOKEN, and ASC_API_KEY_JSON = path to a fastlane App Store Connect
#                API key file {"key_id","issuer_id","key","in_house":false}.
# Android needs: PLAY_JSON_KEY = path to the Google Play service-account JSON key.
# Nothing here builds, submits for review or releases a build.
set -euo pipefail
PLATFORM="${1:?ios or android}"
SHOTS="${2:?screenshots dir}"
cd "$(dirname "$0")/.."
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

case "$PLATFORM" in
  ios)
    : "${ASC_API_KEY_JSON:?set ASC_API_KEY_JSON}"
    # 1. Listing text, categories and age-rating answers from store/store.config.json (EAS Metadata).
    npx --yes eas-cli@latest metadata:push --profile production --non-interactive
    # 2. Screenshots. deliver picks the device slot from each image's pixel size.
    mkdir -p "$WORK/en-US"
    cp "$SHOTS"/ios-6.9/*.png "$WORK/en-US/" 2>/dev/null || true
    for f in "$SHOTS"/ios-6.5/*.png; do [ -e "$f" ] && cp "$f" "$WORK/en-US/65-$(basename "$f")"; done
    for f in "$SHOTS"/ipad-13/*.png; do [ -e "$f" ] && cp "$f" "$WORK/en-US/ipad-$(basename "$f")"; done
    fastlane deliver --api_key_path "$ASC_API_KEY_JSON" --app_identifier com.bnbglobal.jennifer \
      --skip_binary_upload true --skip_metadata true --skip_app_version_update true \
      --screenshots_path "$WORK" --overwrite_screenshots true --force true \
      --submit_for_review false --run_precheck_before_submit false
    ;;
  android)
    : "${PLAY_JSON_KEY:?set PLAY_JSON_KEY}"
    cp -R store/fastlane/metadata/android "$WORK/android"
    mkdir -p "$WORK/android/en-US/images/phoneScreenshots"
    cp "$SHOTS"/play-phone/*.png "$WORK/android/en-US/images/phoneScreenshots/"
    [ -f "$SHOTS/play-feature-graphic.png" ] && cp "$SHOTS/play-feature-graphic.png" "$WORK/android/en-US/images/featureGraphic.png"
    fastlane supply --json_key "$PLAY_JSON_KEY" --package_name com.bnbglobal.jennifer \
      --metadata_path "$WORK/android" --skip_upload_apk true --skip_upload_aab true \
      --skip_upload_changelogs true --track internal
    ;;
  *) echo "ios or android"; exit 2 ;;
esac
