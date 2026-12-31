#!/bin/sh
set -eu
cd "$(dirname -- "$0")/.."
export APP_MODULES="$PWD/node_modules" HOME_ROUTE=/ REFRESH_MANIFEST=1
PAGE_FILE=tactics/src/Tactics.jsx EXTRA_CSS=tactics/tactics.css TITLE="Bier Tactics" OUT=tactics/index.html node scripts/build-page.mjs
