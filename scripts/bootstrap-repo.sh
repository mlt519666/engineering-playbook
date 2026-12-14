#!/usr/bin/env bash
# Creates an empty private remote for this reviewed local checkout. No force push.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
owner="${1:?Usage: bash scripts/bootstrap-repo.sh OWNER [REPOSITORY]}"
repo="${2:-engineering-playbook}"
[[ "$owner" =~ ^[A-Za-z0-9][A-Za-z0-9-]*$ && "$repo" =~ ^[A-Za-z0-9._-]+$ ]] || { echo 'Invalid repository identity' >&2; exit 2; }
for tool in git gh; do command -v "$tool" >/dev/null || { echo "Missing $tool" >&2; exit 2; }; done
gh auth status >/dev/null
if [[ ! -d .git ]]; then
  git init -b main
  # Explicit allowlist; do not stage secrets, environments, DBs or arbitrary files.
  for path in README.md MAINTENANCE.md prd-trigger-matrix.md source-audit.md .gitignore adr templates cases examples scripts agent-skills .github; do
    [[ ! -e "$path" ]] || git add -- "$path"
  done
  git commit -m 'Initialize reviewed architecture playbook'
fi
[[ -z "$(git status --porcelain)" ]] || { echo 'Review and commit changes first.' >&2; exit 2; }
git rev-parse --verify HEAD >/dev/null
if git remote get-url origin >/dev/null 2>&1; then
  echo 'Origin already exists. Inspect it and use ordinary git push; no changes made.' >&2
  exit 2
fi
# Existing remote, authorization error or uncertain lookup must not cause overwrite.
if gh repo view "$owner/$repo" >/dev/null 2>&1; then
  echo 'Repository already exists; use a reviewed clone. No remote changed.' >&2
  exit 2
fi
# gh create is authoritative; if lookup failed for a network reason it will fail safely.
gh repo create "$owner/$repo" --private --source=. --remote=origin --push
