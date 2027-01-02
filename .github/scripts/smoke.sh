#!/usr/bin/env bash
# Usage: smoke.sh <base-url>. Sends x-vercel-protection-bypass when BYPASS is set.
set -euo pipefail
base=${1:?base url}
checks=("/ 307" "/en 200" "/de 200" "/en/providers 200" "/en/provider/mistral 200" "/sitemap.xml 200")
headers=()
[ -n "${BYPASS:-}" ] && headers=(-H "x-vercel-protection-bypass: $BYPASS")
failed=0
for check in "${checks[@]}"; do
  read -r path want <<<"$check"
  code=$(curl -s -o /dev/null -m 60 -w '%{http_code}' "${headers[@]}" "$base$path" || true)
  echo "$path $code (want $want)"
  [ "$code" = "$want" ] || failed=1
done
exit "$failed"
