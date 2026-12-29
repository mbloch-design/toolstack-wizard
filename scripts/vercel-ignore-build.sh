#!/bin/bash
# Vercel "Ignored Build Step" (vercel.json ignoreCommand).
# Exit 0 = skip the build, exit 1 = build.
#
# A push that only touches research/, docs/ or local-only Storybook
# files changes nothing on the site, so it is skipped. Anything else builds. When the comparison cannot be made (shallow clone without the
# previous deployed commit), we build rather than fail: the first version of
# this rule ran `git diff` directly, and a missing commit made Vercel report
# an Error on every research push.

# A reviewed environment-only change also needs a fresh frontend build.
# Set this only on the intended deployment/environment, never infer from secrets.
if [ "${TOOLTRIM_FORCE_BUILD:-}" = "1" ]; then
  echo "Explicit configuration rebuild requested: building."
  exit 1
fi

base="${VERCEL_GIT_PREVIOUS_SHA:-}"

has_commit() { git cat-file -e "$1^{commit}" 2>/dev/null; }

if [ -n "$base" ] && ! has_commit "$base"; then
  git fetch --quiet --depth=100 origin "${VERCEL_GIT_COMMIT_REF:-main}" 2>/dev/null || true
fi
# No reliable base: comparing with HEAD^ alone could skip a site change
# pushed earlier in the same push, so build instead.
if [ -z "$base" ] || ! has_commit "$base"; then
  echo "Previous deployed commit not available: building."
  exit 1
fi

git diff --quiet "$base" HEAD -- . ':(exclude)research' ':(exclude)docs' \
  ':(exclude).storybook' ':(exclude)storybook-static' \
  ':(exclude,glob)src/ds/**/*.stories.ts' ':(exclude,glob)src/ds/**/*.stories.tsx' \
  ':(exclude)src/ds/Conventions/Conventions.mdx' \
  ':(exclude)visual/__screenshots__' ':(exclude)visual/__local__' \
  ':(exclude)visual/playwright.visual.config.ts' ':(exclude)visual/serve.mjs' ':(exclude)visual/stories.visual.ts' \
  ':(exclude)vitest.ds.config.ts' ':(exclude)tsconfig.storybook.json' \
  ':(exclude)scripts/audit-ds-usage.mjs' ':(exclude)scripts/audit-typo-ds.mjs'
status=$?
if [ "$status" -eq 0 ]; then
  echo "Only research/docs or local Storybook files changed since $base: skipping the build."
  exit 0
fi
echo "Site files changed since $base (or diff failed with $status): building."
exit 1
