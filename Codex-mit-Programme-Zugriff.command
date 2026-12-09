#!/bin/bash
set -euo pipefail

project=$(cd "$(dirname "$0")" && pwd)
codex="/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"
if [[ ! -x "$codex" ]]; then
  printf 'Codex wurde am erwarteten Ort in ChatGPT.app nicht gefunden.\n' >&2
  exit 1
fi

exec "$codex" --cd "$project" --sandbox workspace-write --add-dir /Applications --ask-for-approval on-request
