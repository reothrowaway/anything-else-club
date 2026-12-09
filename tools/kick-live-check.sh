#!/usr/bin/env bash
# Show-time check (owner, 9 Dec 2026: "Do all" on the open list): waits until the Anything Else? Kick stream is live,
# then measures the live club page with the real show-time crowd (DGG + Kick chat) on a local test server.
#   bash tools/kick-live-check.sh <out dir> [port=18776] [max days=7]
# Polls the hosted club's /kick/status every 3 min. Once live it waits while the owner's OBS or VLC, a blender.exe,
# or a perf/rig line in ../standby/WORKING-ON.md is there (timing would not count, and his stream comes first). Then:
#   1. club-perf.mjs on club/index.html at the page's own 30 fps cap and uncapped (fill 60 s, settled / moves / party)
#   2. beach-record.mjs: club, the beach trip and the stream ending with the full crowd (video in <out>/video.mp4)
# Exits after one run (or after max days without one). Stops its own server by exact PID.
set -u
OUT=${1:?out dir}; PORT=${2:-18776}; DAYS=${3:-7}
cd "$(dirname "$0")/.."
mkdir -p "$OUT"
LOG="$OUT/check.log"; say() { echo "$(date '+%d %b %H:%M:%S') $*" | tee -a "$LOG"; }
STATUS_URL=https://club.2-29-56-208.sslip.io/kick/status
END=$(( $(date +%s) + DAYS * 86400 ))
busy() {
  tasklist 2>/dev/null | grep -qiE '^(obs64|vlc|blender)\.exe' && { echo "OBS/VLC/Blender running"; return 0; }
  grep -qiE 'rig|perf|timing|render' ../standby/WORKING-ON.md 2>/dev/null && { echo "a perf/render job in WORKING-ON.md"; return 0; }
  return 1
}
say "waiting for the Kick stream to go live (until $(date -d @$END '+%d %b %H:%M'))"
while :; do
  [ "$(date +%s)" -gt "$END" ] && { say "gave up: no live stream in $DAYS days"; exit 2; }
  if curl -s --max-time 20 "$STATUS_URL" | grep -q '"live":true'; then
    if why=$(busy); then say "live, but waiting: $why"; sleep 300; continue; fi
    break
  fi
  sleep 180
done
say "live: $(curl -s --max-time 20 "$STATUS_URL" | head -c 300)"
STATE="$OUT/state"; mkdir -p "$STATE"
( cd club && CLUB_STATE="$PWD/../$STATE" CLUB_NAME="Show-time check" exec node server.mjs "$PORT" ) > "$OUT/server.log" 2>&1 &
sleep 5
PID=$(powershell -NoProfile -Command "(Get-NetTCPConnection -State Listen -LocalPort $PORT -ErrorAction SilentlyContinue).OwningProcess" | tr -d '\r')
say "test server on $PORT (pid $PID)"
BASE=http://127.0.0.1:$PORT node tools/club-perf.mjs "$OUT/perf-30" 60 /club/index.html everyone=1 >> "$LOG" 2>&1
BASE=http://127.0.0.1:$PORT node tools/club-perf.mjs "$OUT/perf-uncapped" uncapped /club/index.html everyone=1\&fps=0 >> "$LOG" 2>&1
# MSYS_NO_PATHCONV: Git Bash would turn PAGE=/club/... into a Git install path (show-time check, 9 Dec 2026)
MSYS_NO_PATHCONV=1 BASE=http://127.0.0.1:$PORT PAGE=/club/index.html QUERY="everyone=1&hint=0&state=0" STEPS='[[0,null,5],[0,"beach",40],[0,"ending",50],[0,"club",30]]' \
  node tools/beach-record.mjs "$OUT/rec" 90 >> "$LOG" 2>&1
FF=logs/m07/tools/ffmpeg.exe
[ -x "$FF" ] && "$FF" -y -loglevel error -f concat -safe 0 -i "$OUT/rec/frames.txt" -vf fps=30 -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart "$OUT/video.mp4" && rm -f "$OUT"/rec/f*.jpg
[ -n "$PID" ] && taskkill //PID "$PID" //F >/dev/null 2>&1
say "done: $OUT (perf-30, perf-uncapped, video.mp4, check.log)"
