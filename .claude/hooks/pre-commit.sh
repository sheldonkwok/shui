#!/bin/bash
# Runs before Claude's `git commit`: fails when `pnpm check` fails, or when it
# rewrote files that then need staging again.
set -euo pipefail

cd "$CLAUDE_PROJECT_DIR"

fingerprint() {
  git ls-files -z --cached --others --exclude-standard | xargs -0 sha1sum 2>/dev/null | sha1sum
}

before=$(fingerprint || true)
pnpm check
after=$(fingerprint || true)

if [ "$before" != "$after" ]; then
  echo "pnpm check rewrote files. Stage the changes and commit again."
  git status --short
  exit 1
fi
