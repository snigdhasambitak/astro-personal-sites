#!/usr/bin/env bash
set -euo pipefail

site_id="${SITE_ID:-example}"
patterns=(
  'salary' 'notice period' 'residence permit' 'date of birth' 'job hunt'
  '\+31[ 0-9]{9,}' '\+91[ -]?[0-9]{10}' '[A-Za-z0-9._%+-]+@gmail\.com'
  '—' '–'
)
denylist="sites/${site_id}/denylist.local.txt"
names="${LEAK_DENYLIST:-}"
if [[ -z "$names" && -f "$denylist" ]]; then
  names=$(cat "$denylist")
fi
while IFS= read -r name; do
  [[ -n "$name" ]] && patterns+=("\\b${name}\\b")
done <<< "$names"

status=0
for p in "${patterns[@]}"; do
  if grep -rniE --exclude-dir=cms "$p" dist; then
    echo "Forbidden pattern in dist: $p" >&2
    status=1
  fi
done
exit "$status"
