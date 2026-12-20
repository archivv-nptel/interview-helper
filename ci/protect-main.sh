#!/usr/bin/env bash
set -euo pipefail
REPO="${1:-archivv-nptel/interview-helper}"
gh api --method PUT "repos/${REPO}/branches/main/protection" --input ci/main-rules.json
echo "Branch protection applied to ${REPO}:main"
