#!/usr/bin/env bash
set -euo pipefail
REPO="${1:-archivv-nptel/interview-helper}"
gh issue create --repo "${REPO}" --title "Standing Engineering & 4-Layer Verification Standard" --body-file ci/standing-guide-issue.md
