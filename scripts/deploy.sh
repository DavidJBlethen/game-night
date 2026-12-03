#!/usr/bin/env bash
# Upload site/ to the web host with lftp (works with FTP, FTPS and SFTP).
#   scripts/deploy.sh                      # sync everything that changed
#   scripts/deploy.sh games.json games/x/index.html   # upload just these files (paths relative to site/)
# Settings come from .env (copy .env.example). Requires lftp (brew install lftp / apt install lftp).
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "Missing .env — copy .env.example and fill it in."; exit 1; }
set -a; source .env; set +a
: "${DEPLOY_URL:?set DEPLOY_URL in .env, e.g. sftp://example.com or ftp://ftp.example.com}"
: "${DEPLOY_USER:?set DEPLOY_USER in .env}"
: "${DEPLOY_PASS:?set DEPLOY_PASS in .env}"
: "${DEPLOY_DIR:?set DEPLOY_DIR in .env, e.g. public_html/game-night}"
command -v lftp >/dev/null || { echo "lftp is not installed."; exit 1; }

if [ $# -gt 0 ]; then
  cmds="set ssl:verify-certificate yes; mkdir -pf $DEPLOY_DIR;"
  for f in "$@"; do
    [ -f "site/$f" ] || { echo "No such file: site/$f"; exit 1; }
    cmds+=" mkdir -pf $DEPLOY_DIR/$(dirname "$f"); put -O $DEPLOY_DIR/$(dirname "$f") site/$f;"
  done
  lftp -u "$DEPLOY_USER","$DEPLOY_PASS" "$DEPLOY_URL" -e "$cmds bye"
else
  lftp -u "$DEPLOY_USER","$DEPLOY_PASS" "$DEPLOY_URL" -e "set ssl:verify-certificate yes; mkdir -pf $DEPLOY_DIR; mirror --reverse --only-newer --verbose site/ $DEPLOY_DIR/; bye"
fi
echo "Deployed."
