#!/usr/bin/env bash
# Put the Anything Else? club prototype on the DinkDonk Cinema server as its own web page (6 Dec 2026).
#   bash mrmouton/club/deploy/deploy.sh [host] [ssh key]      (BUILD_ONLY=1: just build mrmouton/dist/club-web)
#   INSTANCE=testclub bash mrmouton/club/deploy/deploy.sh      -> the Test Club copy (owner, 7 Dec 2026: two clubs, so
#   Mouton and the owner don't share one room and one panel): https://testclub.<ip>.sslip.io/, its own service
#   (mrmouton-testclub, port 8082), folder and settings. Same files as the club.
#   INSTANCE=test3dclub bash mrmouton/club/deploy/deploy.sh    -> the 3D Test Club (owner, 10 Dec 2026: "the url should be
#   test3dclub"): https://test3dclub.<ip>.sslip.io/; its own service (mrmouton-test3dclub, port 8083), folder, settings and panel. The panel is /control.html on both,
#   behind a password again (owner, 10 Dec 2026: "put the password back into the club and testclub"; it had been
#   removed on 7 Dec). The owner types it into a private file next to the project, never in the repo:
#     ../club-panel-password.txt   (one line; the same password for both clubs)
#   This script sends only its SHA-256 to the server (/etc/mrmouton-club/<club>-panel.sha256, root:mrmclub 640) and
#   never prints it. Without that file the deploy stops (PANEL_OPEN=1 deploys an open panel on purpose).
#   defaults: 2.29.56.208, ~/.ssh/dinkdonk_cinema_v2_ed25519 (the cinema's deploy key)
# Result: https://club.<ip with dashes>.sslip.io/  (its own HTTPS name, certificate from Caddy)
# Leaves the cinema alone: its own folder (/opt/mrmouton-club), user (mrmclub), service (mrmouton-club, port 8081)
# and its own block appended to /etc/caddy/Caddyfile (added once; checked with `caddy validate` before the reload).
# Note: the cinema's FORCE_SETUP deploy rewrites the Caddyfile; run this again afterwards to bring the block back.
set -euo pipefail
HOST="${1:-2.29.56.208}"
KEY="${2:-$HOME/.ssh/dinkdonk_cinema_v2_ed25519}"
INSTANCE="${INSTANCE:-club}"
case "$INSTANCE" in
  club) PORT=8081; SVC=mrmouton-club; KEYF=/etc/mrmouton-club/club-panel.sha256; TITLE="" ;;
  testclub) PORT=8082; SVC=mrmouton-testclub; KEYF=/etc/mrmouton-club/testclub-panel.sha256; TITLE="Test Club" ;;
  test3dclub) PORT=8083; SVC=mrmouton-test3dclub; KEYF=/etc/mrmouton-club/test3dclub-panel.sha256; TITLE="3D Test Club" ;;
  *) echo "INSTANCE must be club, testclub or test3dclub" >&2; exit 1 ;;
esac
DOMAIN="$INSTANCE.${HOST//./-}.sslip.io"
SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new "root@$HOST")
HERE="$(cd "$(dirname "$0")" && pwd)"
CLUB="$(cd "$HERE/.." && pwd)"
MM="$(cd "$CLUB/.." && pwd)"
SHARED="$(cd "$MM/shared" && pwd)"   # the club's own copy of DinkDonk's chat/emote code (separate repo since 8 Dec 2026)
# the panel password's SHA-256 (from the owner's private file; the password itself never leaves this PC)
PWFILE="${PANEL_PASSWORD_FILE:-$MM/../club-panel-password.txt}"
PANELHASH=""
if [ -s "$PWFILE" ]; then
  PANELHASH="$(head -n 1 "$PWFILE" | sed '1s/^\xEF\xBB\xBF//' | tr -d '\r\n' | sha256sum | cut -d' ' -f1)"   # (Notepad's BOM and line ending are not part of it)
  [ "$PANELHASH" = "$(printf '' | sha256sum | cut -d' ' -f1)" ] && { echo "the panel password file's first line is empty" >&2; exit 1; }
elif [ "${PANEL_OPEN:-}" != 1 ]; then
  echo "no panel password: put it on the first line of $PWFILE (or PANEL_OPEN=1 for an open panel)" >&2; exit 1
fi

# ---- bundle: only what the page loads ----
# each club builds its own bundle (Sol QA1 16, 9 Dec 2026: both used one folder, so two deploys at once mixed them)
OUT="$MM/dist/club-web-$INSTANCE"
rm -rf "$OUT"
mkdir -p "$OUT/club/data" "$OUT/club/assets" "$OUT/drafts/m03" "$OUT/shared"
cp "$CLUB/server.mjs" "$CLUB/index.html" "$CLUB/control.html" "$CLUB/look.js" "$CLUB/look-director.js" "$CLUB/panel-key.js" "$CLUB/filter-menu.js" "$CLUB/loading.js" "$CLUB/beach.js" "$CLUB/beach-shows.js" "$CLUB/beach-life.js" "$CLUB/armband.js" "$OUT/club/"
# /club/index-qa.html on the hosted clubs is the live page (the local QA copy holds unpromoted work and its own scripts,
# such as beach-qa.js, that never ship)
cp "$CLUB/index.html" "$OUT/club/index-qa.html"
# live: pack-m (club) + beach-j (beach) + ending + life-a, club-life-a (beach-life.js) + life-b (L5 life picks); rollback: pack-l (?pack=/club/art/pack-l/) + beach-i (?beachpack=/club/art/beach-i/)
# (8 Dec 2026: the repo holds only these; older packs stay on the build PC)
mkdir -p "$OUT/club/art" && cp -r "$CLUB/art/pack-l" "$CLUB/art/pack-m" "$CLUB/art/beach-i" "$CLUB/art/beach-j" "$CLUB/art/ending" "$CLUB/art/life-a" "$CLUB/art/club-life-a" "$CLUB/art/armband-a" "$CLUB/art/boombox-a" "$CLUB/art/life-b" "$OUT/club/art/"
cp "$CLUB"/data/*.json "$OUT/club/data/" 2>/dev/null || true   # (data/state/ is the local server's saved settings: not shipped)
cp -r "$CLUB"/assets/* "$OUT/club/assets/"
cp "$MM/drafts/m03/draft-04.png" "$MM/drafts/m03/floor-04.json" "$OUT/drafts/m03/"
cp "$SHARED/core.js" "$SHARED/base.css" "$SHARED/emote-facing.json" "$SHARED/emote-sleep.json" "$OUT/shared/"
# the hosted page is https: chat must use wss:// there (the shared core.js says ws://); checked so a changed line fails the build
sed -i 's#new WebSocket(`ws://${cfg.relay}/__dgg_chat_ws`)#new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${cfg.relay}/__dgg_chat_ws`)#' "$OUT/shared/core.js"
grep -q 'location.protocol === "https:" ? "wss" : "ws"' "$OUT/shared/core.js" || { echo "core.js chat line changed: wss patch not applied" >&2; exit 1; }
# the 3D club (three.js) is every club's front page (owner, 12 Dec 2026: "from now on, the 3D club will be the default
# one"; server.mjs serves / from club/3d-test.html); the regular club is kept for reference at /classic.html
# (club/index.html) and /club/index-qa.html
if true; then
  cp "$CLUB"/3d-*.js "$CLUB/3d-test.html" "$OUT/club/"
  mkdir -p "$OUT/club/vendor" && cp -r "$CLUB/vendor/three" "$OUT/club/vendor/"
  # the model folder the page loads by default (club3d-b on 10 Dec 2026)
  M3D="$(grep -E "q\.get\('model'\) \|\|" "$CLUB/3d-test.js" | grep -oE "/club/art/club3d-[a-z0-9]+/" | head -n 1)"
  [ -n "$M3D" ] && [ -d "$MM$M3D" ] || { echo "3d-test.js: default model folder not found ($M3D)" >&2; exit 1; }
  cp -r "$MM$M3D" "$OUT/club/art/"
  # every other art folder the 3D page loads (the beach model beach3d-a since M44, 11 Dec 2026); club3d-a is only the
  # ?model= rollback and stays local
  for d in $(grep -ohE "/club/art/[a-z0-9-]+/" "$CLUB"/3d-*.js "$CLUB/3d-test.html" | sort -u); do
    [ -d "$OUT$d" ] && continue
    [ "$d" = /club/art/club3d-a/ ] && continue
    [ -d "$MM$d" ] || { echo "the 3D page loads $d, which is not on this PC" >&2; exit 1; }
    cp -r "$MM$d" "$OUT/club/art/"
  done
  # every 3D module the page imports must be in the bundle
  for m in $(grep -ohE "['\"](\./|/club/)3d-[a-z0-9-]+\.js['\"]" "$OUT"/club/3d-*.js "$OUT/club/3d-test.html" | grep -oE '3d-[a-z0-9-]+\.js' | sort -u); do
    [ -f "$OUT/club/$m" ] || { echo "the 3D page imports $m, which is not in the bundle" >&2; exit 1; }
  done
  for m in $(grep -ohE "three/addons/[A-Za-z0-9_./-]+\.js" "$OUT"/club/3d-*.js | sed 's#^three/##' | sort -u); do
    [ -f "$OUT/club/vendor/three/$m" ] || { echo "the 3D page imports three/$m, which is not in club/vendor/three" >&2; exit 1; }
  done
fi
# every script a shipped page loads must be in the bundle (a page that loads a missing script fails the build)
for page in "$OUT"/club/*.html; do
  for src in $(grep -oE 'src="/(club|shared)/[A-Za-z0-9_./-]+\.js"' "$page" | sed -E 's#^src="/##; s#"$##'); do
    [ -f "$OUT/$src" ] || { echo "$(basename "$page") loads /$src, which is not in the bundle" >&2; exit 1; }
  done
done
( cd "$OUT" && find . -type f ! -name SHA256SUMS | sort | xargs sha256sum > "../club-web-$INSTANCE.sums" && mv "../club-web-$INSTANCE.sums" SHA256SUMS )   # (each club its own temp file: Terra QA3 5)
echo "bundle: $(du -sh "$OUT" | cut -f1) in $OUT"
[ "${BUILD_ONLY:-}" = 1 ] && exit 0

# ---- upload and switch ----
# (30 Dec 2026) only the files that differ from the release on the server are sent (the art is 300 MB and rarely changes): the
# new release starts as a copy of the current one, files no longer in the bundle are removed, and the check of every file
# against SHA256SUMS below still decides. FULL=1 sends everything.
HAVE="$MM/dist/club-web-$INSTANCE.have" LIST="$MM/dist/club-web-$INSTANCE.list"
: > "$HAVE"; [ "${FULL:-}" = 1 ] || "${SSH[@]}" "cat /opt/$SVC/current/SHA256SUMS 2>/dev/null || true" > "$HAVE"
LC_ALL=C comm -23 <(LC_ALL=C sort "$OUT/SHA256SUMS") <(LC_ALL=C sort "$HAVE") | cut -c67- > "$LIST"
echo ./SHA256SUMS >> "$LIST"
echo "sending $(wc -l < "$LIST") of $(wc -l < "$OUT/SHA256SUMS") files"
COPY=true; [ -s "$HAVE" ] && COPY="cp -a /opt/$SVC/current/. /opt/$SVC/next/"
tar -C "$OUT" -czf - -T "$LIST" | "${SSH[@]}" "set -e; rm -rf /opt/$SVC/next; mkdir -p /opt/$SVC/next; $COPY; cd /opt/$SVC/next; tar -xzf -
  cut -c67- SHA256SUMS > /tmp/$SVC.files; find . -type f ! -name SHA256SUMS | grep -vxFf /tmp/$SVC.files | tr '\\n' '\\0' | xargs -0 -r rm -f --; rm -f /tmp/$SVC.files"
rm -f "$HAVE" "$LIST"
"${SSH[@]}" DOMAIN="$DOMAIN" SVC="$SVC" PORT="$PORT" KEYF="$KEYF" PANELHASH="$PANELHASH" TITLE="'$TITLE'" bash -s <<'REMOTE'
set -euo pipefail
D=/opt/$SVC
cd $D/next && sha256sum -c --quiet SHA256SUMS
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ] || { echo "node 22+ needed (has $(node -v))" >&2; exit 1; }
id mrmclub >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin mrmclub
# the release before this one is kept in $D/previous; if the new one doesn't answer after the restart, it is put back
# and restarted (Sol QA1 16, 9 Dec 2026: a failed release stayed installed)
rm -rf $D/previous
[ -d $D/current ] && mv $D/current $D/previous
mv $D/next $D/current
rollback() {
  echo "the new release did not start; putting the previous one back" >&2
  if [ -d $D/previous ]; then rm -rf $D/failed; mv $D/current $D/failed; mv $D/previous $D/current; systemctl restart $SVC || true; fi
  exit 1
}
chown -R root:root $D && chmod -R a+rX $D
# the panel password's hash (owner, 10 Dec 2026); an open panel only with PANEL_OPEN=1 (then no hash file, no variable)
rm -f /etc/mrmouton-club/admin-key /etc/mrmouton-club/testclub-key   # (the old 7 Dec key files, if any)
HASHENV=""
if [ -n "$PANELHASH" ]; then
  install -d -m 755 /etc/mrmouton-club
  ( umask 027; printf '%s\n' "$PANELHASH" > "$KEYF.new" ) && chown root:mrmclub "$KEYF.new" && chmod 640 "$KEYF.new" && mv "$KEYF.new" "$KEYF"
  HASHENV="Environment=CLUB_ADMIN_HASH_FILE=$KEYF"
else
  rm -f "$KEYF"
fi
cat > /etc/systemd/system/$SVC.service <<UNIT
[Unit]
Description=Anything Else? club prototype ($SVC: hosted page, DGG + Kick chat)
After=network-online.target
Wants=network-online.target

[Service]
User=mrmclub
WorkingDirectory=$D/current
Environment=NODE_ENV=production PORT=$PORT SHARED_DIR=$D/current/shared KICK_CHANNEL=anythingelse
Environment=CLUB_STATE=/var/lib/$SVC "CLUB_NAME=$TITLE"
# (private add-ons, if any: not in this repo and not in the bundle; served only after the panel password, see serveX in server.mjs)
Environment=CLUB_X_DIR=/opt/mrmouton-x
$HASHENV
StateDirectory=$SVC
ExecStart=/usr/bin/node club/server.mjs
Restart=always
RestartSec=3
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
MemoryMax=400M

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable $SVC >/dev/null
systemctl restart $SVC || true   # (a failed restart goes on to the check below and its rollback: set -e ended the script first; Terra QA3 2)
ok=0
for i in $(seq 1 20); do
  sleep 1
  if curl -fsS -o /dev/null http://127.0.0.1:$PORT/kick/status && curl -fsS -o /dev/null http://127.0.0.1:$PORT/ && curl -fsS -o /dev/null http://127.0.0.1:$PORT/club/beach.js; then ok=1; break; fi
done
[ $ok = 1 ] || rollback
if ! grep -q "^$DOMAIN " /etc/caddy/Caddyfile; then
  cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.before-$SVC
  cat >> /etc/caddy/Caddyfile <<CADDY

# Anything Else? club prototype, $SVC (mrmouton/club/deploy/deploy.sh)
$DOMAIN {
	encode zstd gzip
	header {
		Strict-Transport-Security "max-age=31536000"
		-Server
	}
	reverse_proxy 127.0.0.1:$PORT {
		flush_interval -1
	}
}
CADDY
  if caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
    # (7 Dec 2026: Caddy 2.6.2 panicked during a reload of a valid config and exited, taking the cinema down for about
    # two minutes; if it isn't running after the reload, start it again)
    systemctl reload caddy || true
    sleep 2
    systemctl is-active --quiet caddy || { echo "caddy stopped during the reload; starting it again" >&2; systemctl start caddy; }
  else
    echo "Caddyfile did not validate; restoring the old one" >&2
    cp /etc/caddy/Caddyfile.before-$SVC /etc/caddy/Caddyfile
    exit 1
  fi
fi
sleep 3
systemctl is-active $SVC dinkdonk-cinema caddy
curl -fsS http://127.0.0.1:$PORT/kick/status; echo
REMOTE

for i in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsS "https://$DOMAIN/kick/status" >/dev/null 2>&1; then echo "live: https://$DOMAIN/"; exit 0; fi
  sleep 6
done
echo "https://$DOMAIN/ did not answer yet (certificate may still be coming); check: ${SSH[*]} journalctl -u caddy -n 30" >&2
exit 1
