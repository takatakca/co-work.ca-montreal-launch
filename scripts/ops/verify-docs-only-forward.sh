#!/usr/bin/env bash
# Exact-source CI may be reused only when every later main commit changes
# purely documentary files excluded from the public static release digest.
# This does NOT permit source, SQL, lockfile, workflow or runtime edits.
set -euo pipefail

if [ "$#" -ne 2 ] || ! [[ "$1" =~ ^[0-9a-f]{40}$ && "$2" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Two commit SHA-1 values required" >&2
  exit 1
fi
verified="$1"
main_tip="$2"
if [ "$main_tip" = "$verified" ]; then
  exit 0
fi
if ! git merge-base --is-ancestor "$verified" "$main_tip"; then
  echo "Current main is not a descendant of CI-approved source" >&2
  exit 1
fi

count=0
while IFS= read -r -d '' path; do
  count=$((count + 1))
  if [ "$path" != "WORKLOG.md" ] && ! [[ "$path" =~ ^docs/[^/]+\.md$ ]]; then
    echo "New CI required: non-documentary main change" >&2
    exit 1
  fi
done < <(git diff --name-only -z "$verified" "$main_tip")
if [ "$count" -eq 0 ]; then
  echo "Main has changed but no documentary delta was found" >&2
  exit 1
fi
echo "Verified main changed only root-level docs Markdown or WORKLOG.md."
