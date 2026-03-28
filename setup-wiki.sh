#!/bin/bash
set -e

cd "$(dirname "$0")"

echo "==> Starting containers..."
docker compose up -d

echo "==> Waiting for database to be ready..."
docker compose exec -T db bash -c 'while ! healthcheck.sh --connect --innodb_initialized 2>/dev/null; do sleep 2; done'

echo "==> Installing MediaWiki..."
docker compose exec -T mediawiki php maintenance/run.php install \
  --dbserver=db \
  --dbname=mediawiki \
  --dbuser=mediawiki \
  --dbpass=mediawiki \
  --server="http://localhost:8080" \
  --scriptpath="" \
  --lang=en \
  --pass=adminpassword123 \
  "Test Wiki" \
  "Admin"

echo "==> Copying LocalSettings.php from container..."
docker compose cp mediawiki:/var/www/html/LocalSettings.php ./LocalSettings.php

# Enable bot passwords and file uploads
cat >> ./LocalSettings.php << 'EOF'

# Enable bot passwords
$wgEnableBotPasswords = true;

# Enable file uploads
$wgEnableUploads = true;

# Allow upload from URL
$wgAllowCopyUploads = true;
$wgGroupPermissions['sysop']['upload_by_url'] = true;
EOF

echo "==> Copying updated LocalSettings.php back into container..."
docker compose cp ./LocalSettings.php mediawiki:/var/www/html/LocalSettings.php

echo "==> Restarting mediawiki with updated config..."
docker compose restart mediawiki
sleep 3

echo "==> Creating bot password..."
BOT_PASS=$(docker compose exec -T mediawiki php maintenance/run.php createBotPassword \
  --appid skill-test \
  --grants basic,editpage,editprotected,createeditmovepage,uploadfile,highvolume,delete \
  Admin 2>&1 | sed -n "s/.*password:'\([^']*\)'.*/\1/p")

if [ -z "$BOT_PASS" ]; then
  echo ""
  echo "NOTE: Could not auto-extract bot password."
  echo "Run manually:"
  echo "  docker compose exec mediawiki php maintenance/run.php createBotPassword --appid skill-test --grants basic,editpage,editprotected,createeditmovepage,uploadfile,highvolume,delete Admin"
  echo ""
  echo "Then add to skill/mediawiki/scripts/.env:"
  echo "  MEDIAWIKI_URL=http://localhost:8080"
  echo "  MEDIAWIKI_SCRIPT_PATH="
  echo '  MEDIAWIKI_USERNAME=Admin@skill-test'
  echo '  MEDIAWIKI_PASSWORD=<password from above>'
else
  echo ""
  echo "==> Done! Add these to skill/mediawiki/scripts/.env:"
  echo ""
  echo "MEDIAWIKI_URL=http://localhost:8080"
  echo "MEDIAWIKI_SCRIPT_PATH="
  echo "MEDIAWIKI_USERNAME=Admin@skill-test"
  echo "MEDIAWIKI_PASSWORD=$BOT_PASS"
fi
