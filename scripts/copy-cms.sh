#!/usr/bin/env bash
set -euo pipefail

src=node_modules/@sveltia/cms/dist
dest=public/admin/cms
rm -rf "$dest"
mkdir -p "$dest"
cp "$src/sveltia-cms.js" "$dest/"
cp -R "$src/chunks" "$dest/"
find "$dest" -name '*.map' -delete
