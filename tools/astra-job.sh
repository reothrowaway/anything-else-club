#!/bin/bash
# Runs one Astra (Codex) job and only returns when the job has ended, so Claude starts it as a background task and is
# woken the moment Astra finishes (owner, 13 Dec 2026: "you're missing every time that Astra's finish with a job ... find
# another method of knowing when the Astra jobs are done").
#
#   bash tools/astra-job.sh <worktree> <log file> <new|session id> "<prompt>"
#
# - new: `codex exec`; a session id: `codex exec resume <id>`. Always GPT-6.3 Astra, high effort (AGENTS.md).
# - While it runs: Codex weekly usage every 5 min into <log dir>/usage-watch.log. At 90% or more used it returns at once
#   with WARN90 (the job keeps running; Claude stops it at a clean point, owner's 90% rule).
# - When the job ends it prints ASTRA_DONE, the exit code, the session id and the job's last lines (its STATUS).
set -u
WT=$1; LOG=$2; SES=$3; PROMPT=$4
HERE=$(cd "$(dirname "$0")/.." && pwd)
USAGE="$HERE/../standby/roxy3d/tools/codex-usage.sh"
mkdir -p "$(dirname "$LOG")"; ULOG="$(dirname "$LOG")/usage-watch.log"
ARGS=(-m gpt-6.3-astra -c model_reasoning_effort=high -c sandbox_mode=workspace-write -c sandbox_workspace_write.network_access=true --skip-git-repo-check ${ASTRA_ADD_DIRS:-})
# Fast mode until 31 Dec 2026 (owner, 16 Dec 2026: Fast costs the Standard rate until 1 Jan 2027).
# From then on the tier is set to default here, because Fast counts double and the owner's Codex config may ask for it.
if [ "$(date +%Y%m%d)" -lt 20270101 ]; then ARGS+=(-c 'service_tier="fast"' -c features.fast_mode=true)
else ARGS+=(-c 'service_tier="default"' -c features.fast_mode=false); fi
(
  cd "$WT" || exit 97
  if [ "$SES" = new ]; then codex exec "${ARGS[@]}" "$PROMPT"; else codex exec resume "$SES" "${ARGS[@]}" "$PROMPT"; fi
) > "$LOG" 2>&1 &
JOB=$!
n=0
while kill -0 "$JOB" 2>/dev/null; do
  if [ $((n % 10)) -eq 0 ]; then
    full=$(bash "$USAGE" 2>&1); r=$(tail -1 <<<"$full"); echo "$(date '+%d %b %H:%M') $r" >> "$ULOG"
    grep '^CODEX_RESET' <<<"$full" | sort -u | while read -r x; do grep -qF "$x" "$ULOG" || echo "$(date '+%d %b %H:%M') $x" >> "$ULOG"; done
    pct=$(echo "$r" | grep -o 'used: [0-9.]*' | grep -o '[0-9.]*$')
    if [ -n "$pct" ] && awk "BEGIN{exit !($pct>=90)}"; then echo "WARN90 (job still running, stop it at a clean point): $r"; exit 0; fi
  fi
  n=$((n + 1)); sleep 30
done
wait "$JOB"; rc=$?
echo "exit $rc" >> "$LOG"
echo "ASTRA_DONE exit=$rc session=$(grep -m1 -o 'session id: .*' "$LOG" | cut -d' ' -f3) log=$LOG"
grep -n 'STATUS' "$LOG" | tail -2
# a Codex weekly reset not yet told to the owner (codex-usage.sh keeps it until `codex-usage.sh --told`)
bash "$USAGE" 2>&1 | grep '^CODEX_RESET' | sed 's/^/TELL OWNER: /'
tail -c 1500 "$LOG"
