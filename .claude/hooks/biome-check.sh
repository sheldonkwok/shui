#!/bin/bash
set -euo pipefail

cd "$CLAUDE_PROJECT_DIR"
pnpm run strip-comments
pnpm exec biome check --write .
