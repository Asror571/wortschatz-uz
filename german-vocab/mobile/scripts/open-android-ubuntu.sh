#!/usr/bin/env bash
set -euo pipefail
mobile_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
export ANDROID_HOME="$HOME/Android/Sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
adb_bin="$ANDROID_HOME/platform-tools/adb"
log_dir="$HOME/.cache/wortschatz-android"
mkdir -p "$log_dir"
if ! "$adb_bin" -s emulator-5580 get-state >/dev/null 2>&1; then
  nohup "$ANDROID_HOME/emulator/emulator" -avd Wortschatz_Phone -port 5580 -no-metrics -no-snapshot -no-boot-anim -gpu host -feature -Vulkan -memory 2048 -cores 2 > "$log_dir/emulator.log" 2>&1 &
fi
if ! curl --silent --fail http://127.0.0.1:8082/status | rg -q 'packager-status:running'; then
  if curl --silent --max-time 2 http://127.0.0.1:8082/ >/dev/null; then
    echo 'Port 8082 is occupied by another app.' >&2; exit 1
  fi
  cd "$mobile_dir"
  nohup npm start -- --port 8082 --localhost --max-workers 2 > "$log_dir/metro.log" 2>&1 &
fi
for ((attempt=0; attempt<120; attempt++)); do
  if [[ "$("$adb_bin" -s emulator-5580 shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == 1 ]]; then break; fi
  sleep 1
done
"$adb_bin" -s emulator-5580 reverse tcp:8082 tcp:8082
"$adb_bin" -s emulator-5580 reverse tcp:3013 tcp:3013
"$adb_bin" -s emulator-5580 reverse tcp:54321 tcp:54321
"$adb_bin" -s emulator-5580 shell am start -a android.intent.action.VIEW -d exp://127.0.0.1:8082 host.exp.exponent
if ! curl --silent --fail http://127.0.0.1:8094/ >/dev/null; then
  nohup python3 "$mobile_dir/scripts/android-viewer.py" > "$log_dir/viewer.log" 2>&1 &
fi
sleep 1
xdg-open http://127.0.0.1:8094/ >/dev/null 2>&1 &
