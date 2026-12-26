#!/bin/sh
# Turns on the commit check after `npm install`, unless the repository already has its own hooks.
cd "$(dirname "$0")/.." || exit 0
hook=$(git rev-parse --git-path hooks/pre-commit 2>/dev/null) || exit 0
[ -n "$(git config core.hooksPath)" ] && exit 0
if [ -e "$hook" ]; then
  echo "Commit check not installed: this repository already has a pre-commit hook."
  exit 0
fi
git config core.hooksPath "$(git rev-parse --show-prefix)githooks"
