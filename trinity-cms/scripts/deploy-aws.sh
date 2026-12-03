#!/usr/bin/env bash
# Deploy on the client's AWS server. Run by the GitHub "Deploy to AWS" workflow (or by hand over SSH):
#   bash /var/www/trinity/trinity-cms/scripts/deploy-aws.sh
# Pulls main, installs, builds, restarts PM2. Stops at the first failure, so a broken build never replaces the running site.
set -euo pipefail

# Everything lives in a function and the script exits right after calling it: git reset below can rewrite this very
# file while bash is still reading it, and a function is parsed completely before it runs.
main() {
  export PATH="$PATH:/usr/bin:/usr/local/bin"

  cd /var/www/trinity
  git fetch origin main
  git reset --hard origin/main

  cd trinity-cms
  npm ci
  npm run build
  pm2 restart trinity --update-env
  pm2 save
  echo "deployed $(git rev-parse --short HEAD)"
}

main "$@"
exit
