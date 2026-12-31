#!/bin/sh
# Baut ../index.html aus den Quellen. Einmalig vorher: npm install (in diesem Ordner)
set -e
cd "$(dirname "$0")"
node bauen.mjs
