#!/usr/bin/env bash
# Usage: vercel-promote.sh <deployment-url> <production-host>. Needs VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID.
set -euo pipefail
deployment=${1:?deployment url}
host=${2:?production host}
api=https://api.vercel.com
auth=(-H "Authorization: Bearer $VERCEL_TOKEN")

deployment_id() { curl -sf "${auth[@]}" "$api/v13/deployments/$1?teamId=$VERCEL_ORG_ID" | jq -r .id; }

target=$(deployment_id "${deployment#https://}")
test -n "$target" && test "$target" != null
if [ "$(deployment_id "$host")" = "$target" ]; then
  echo "$deployment is already live on $host"
  exit 0
fi
curl -sf -X POST "${auth[@]}" "$api/v10/projects/$VERCEL_PROJECT_ID/promote/$target?teamId=$VERCEL_ORG_ID" >/dev/null
for _ in $(seq 36); do
  if [ "$(deployment_id "$host")" = "$target" ]; then
    echo "$host now serves $deployment"
    exit 0
  fi
  sleep 5
done
echo "$host does not serve $deployment after 3 minutes" >&2
exit 1
