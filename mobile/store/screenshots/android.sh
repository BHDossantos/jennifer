#!/usr/bin/env bash
# Google Play phone screenshots from a release APK built with EXPO_PUBLIC_STORE_SCREENSHOTS=1
# (sample data, see lib/storeScreenshots.ts). Runs inside reactivecircus/android-emulator-runner
# on a Pixel 2 profile (1080x1920). From mobile/:
#   bash store/screenshots/android.sh path/to/app-release.apk store-screenshots
set -euo pipefail
APK="$1"
OUT="${2:-store-screenshots}/play-phone"
PKG=com.bnbglobal.jennifer
mkdir -p "$OUT"

adb wait-for-device
adb shell cmd uimode night yes || true
# Clean status bar (Android demo mode): 9:41, full battery, full signal, no notification icons.
adb shell settings put global sysui_demo_allowed 1
demo() { adb shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null; }
demo enter
demo clock -e hhmm 0941
demo battery -e level 100 -e plugged false
demo network -e wifi show -e level 4
demo network -e mobile show -e datatype none -e level 4
demo notifications -e visible false

adb install -r "$APK"
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null
sleep 20

SCREENS=(
  "01-talk|"
  "02-today|jennifer://today"
  "03-approvals|jennifer://actions"
  "04-inbox|jennifer://conversations"
  "05-conversation|jennifer://conversation/c1"
  "06-memory|jennifer://memory"
)
for entry in "${SCREENS[@]}"; do
  name="${entry%%|*}"; url="${entry#*|}"
  if [ -n "$url" ]; then adb shell am start -W -a android.intent.action.VIEW -d "$url" "$PKG" >/dev/null; sleep 6; fi
  adb exec-out screencap -p > "$OUT/$name.png"
done
demo exit || true
