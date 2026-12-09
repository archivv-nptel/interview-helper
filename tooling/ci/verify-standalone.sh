#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

if [[ -n $(git ls-files -s | awk '$1 == 160000') ]] || [[ -n $(git ls-files ':(glob)**/.gitmodules') ]]; then
  printf '%s\n' 'Standalone snapshots cannot include submodules.' >&2
  exit 1
fi

reject_matches() {
  local result=0
  git grep -niIE "$@" || result=$?
  if (( result != 1 )); then
    return 1
  fi
}

# Build the pointer signature at runtime so this check cannot match itself.
reject_matches '^version https://git-lfs[.]github[.]com/spec/v1$'
# An absolute machine path starts at a token boundary. Imports and API paths
# legitimately contain segments such as features/workspace or career/workspace.
reject_matches "(^|[[:space:]\"'\`=(]|file://)/(tmp|workspace)/[^[:space:]]+" -- . ':(exclude)tooling/ci/verify-standalone.sh'
reject_matches 'rxresu[.]me|(^|[^[:alnum:]])rx[.]cv([^[:alnum:]]|$)|reactive-resume/reactive-resume|reactive resume' -- apps packages Dockerfile compose.yml README.md
