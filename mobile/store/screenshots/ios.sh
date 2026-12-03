#!/usr/bin/env bash
# App Store screenshots from a simulator build made with EXPO_PUBLIC_STORE_SCREENSHOTS=1
# (sample data, see lib/storeScreenshots.ts). Run from mobile/ on a macOS GitHub runner:
#   bash store/screenshots/ios.sh path/to/Jennifer.app store-screenshots
# Writes <out>/ios-6.9, <out>/ios-6.5 and <out>/ipad-13 (app.json has supportsTablet: true).
set -euo pipefail
APP="$1"
OUT="${2:-store-screenshots}"
BUNDLE=com.bnbglobal.jennifer

RUNTIME=$(xcrun simctl list runtimes -j | python3 -c '
import json, sys
rs = [r for r in json.load(sys.stdin)["runtimes"] if r.get("platform") == "iOS" and r.get("isAvailable")]
rs.sort(key=lambda r: [int(p) for p in r["version"].split(".")])
print(rs[-1]["identifier"])')
echo "iOS runtime: $RUNTIME"
TYPES=$(xcrun simctl list devicetypes -j)

# Screens: name and deep link (scheme "jennifer" from app.json). The first one is the launch screen.
SCREENS=(
  "01-talk|"
  "02-today|jennifer://today"
  "03-approvals|jennifer://actions"
  "04-inbox|jennifer://conversations"
  "05-conversation|jennifer://conversation/c1"
  "06-memory|jennifer://memory"
)

shoot() {
  local folder="$1"; shift
  local type=""
  for candidate in "$@"; do
    if echo "$TYPES" | python3 -c 'import json,sys; n=sys.argv[1]; sys.exit(0 if any(t["name"]==n for t in json.load(sys.stdin)["devicetypes"]) else 1)' "$candidate"; then type="$candidate"; break; fi
  done
  if [ -z "$type" ]; then echo "::error::No simulator type for $folder (tried: $*)"; return 1; fi
  echo "== $folder on $type"
  mkdir -p "$OUT/$folder"
  local udid
  udid=$(xcrun simctl create "store-$folder" "$type" "$RUNTIME")
  xcrun simctl boot "$udid"
  xcrun simctl bootstatus "$udid" -b
  xcrun simctl ui "$udid" appearance dark
  xcrun simctl status_bar "$udid" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 \
    --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
  xcrun simctl install "$udid" "$APP"
  xcrun simctl launch "$udid" "$BUNDLE"
  sleep 15
  for entry in "${SCREENS[@]}"; do
    local name="${entry%%|*}" url="${entry#*|}"
    if [ -n "$url" ]; then xcrun simctl openurl "$udid" "$url"; sleep 6; fi
    xcrun simctl io "$udid" screenshot --type=png "$OUT/$folder/$name.png"
  done
  xcrun simctl shutdown "$udid" || true
  xcrun simctl delete "$udid" || true
}

shoot ios-6.9 "iPhone 16 Pro Max" "iPhone 17 Pro Max"
shoot ios-6.5 "iPhone 14 Plus" "iPhone 13 Pro Max" "iPhone 12 Pro Max" "iPhone 11 Pro Max"
shoot ipad-13 "iPad Pro 13-inch (M4)" "iPad Pro 13-inch (M5)"
