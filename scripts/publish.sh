#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
owner="${1:?Usage: bash scripts/publish.sh OWNER}"
command -v gh >/dev/null
command -v git >/dev/null
gh auth status
if [[ ! -d .git ]]; then
  git init -b main
  git add README.md adr templates prd-trigger-matrix.md MAINTENANCE.md source-audit.md scripts
  git commit -m "Initialize engineering playbook"
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo "Commit or review local changes before publishing." >&2
  exit 1
fi
if git remote get-url origin >/dev/null 2>&1; then
  echo "Origin already exists. Verify the remote before pushing." >&2
  exit 1
fi
gh repo create "$owner/engineering-playbook" --private --source=. --remote=origin --push
