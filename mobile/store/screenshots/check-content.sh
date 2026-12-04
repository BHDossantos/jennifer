#!/usr/bin/env bash
# Reads each screenshot with OCR (tesseract) and fails if a screen doesn't show what it should
# (for example an error screen, a system dialog, or the connect screen instead of sample data).
#   bash store/screenshots/check-content.sh store-screenshots [folder...]
set -uo pipefail
ROOT="${1:-store-screenshots}"; shift || true
FOLDERS=("$@"); [ ${#FOLDERS[@]} -eq 0 ] && FOLDERS=(ios-6.9 ios-6.5 ipad-13 play-phone)
expect() {
  case "$1" in
    01-talk*) echo "Tap to talk" ;;
    02-today*) echo "CALENDAR" ;;
    03-approvals*) echo "headcount" ;;
    04-inbox*) echo "Inbox" ;;
    05-conversation*) echo "headcount" ;;
    06-memory*) echo "PENDING MEMORY" ;;
  esac
}
bad=0
for folder in "${FOLDERS[@]}"; do
  for f in "$ROOT/$folder"/*.png; do
    [ -e "$f" ] || continue
    name=$(basename "$f" .png)
    text=$(tesseract "$f" - 2>/dev/null | tr '\n' ' ')
    want=$(expect "$name")
    if echo "$text" | grep -qiE "hit a problem|Open in .Jennifer|Connect this phone|Something went wrong"; then
      echo "BAD $folder/$name: shows an error, dialog or the connect screen; read: ${text:0:120}"; bad=1
    elif [ -n "$want" ] && ! echo "$text" | grep -qi "$want"; then
      echo "BAD $folder/$name: expected to read \"$want\"; read: ${text:0:120}"; bad=1
    else
      echo "ok  $folder/$name"
    fi
  done
done
exit $bad
