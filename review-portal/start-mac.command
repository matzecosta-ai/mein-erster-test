#!/bin/bash
# Doppelklick startet das Review-Portal lokal unter http://localhost:8000
cd "$(dirname "$0")"
if ! command -v php >/dev/null 2>&1; then
  echo "PHP ist nicht installiert. Im Terminal installieren mit:  brew install php"
  echo "(Homebrew gibt es unter https://brew.sh)"
  read -n 1 -s -r -p "Taste drücken zum Schließen"; exit 1
fi
echo "Review-Portal läuft: http://localhost:8000   (Beenden: dieses Fenster schließen)"
( sleep 1; open "http://localhost:8000/install.php" ) &
php -d upload_max_filesize=64M -d post_max_size=70M -S localhost:8000 dev-router.php
