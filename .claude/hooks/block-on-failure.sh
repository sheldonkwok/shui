#!/bin/bash
# Runs a sibling script and exits 2 if it fails. Claude Code only blocks on
# exit 2, and sends stderr back to Claude as the reason.
set -uo pipefail

script="$1"
if output=$("$(dirname "$0")/$script" 2>&1); then
  exit 0
fi

# With an empty stdout, Claude Code reads "No such file" in stderr as a missing
# hook script and doesn't block.
echo "$script failed"
printf '%s failed. Last lines of output:\n%s\n' "$script" "$(tail -n 100 <<<"$output" | tail -c 8000)" >&2
exit 2
