#!/usr/bin/env bash
# Builds the archive uploaded to Hostinger's Node.js app (docs/06, "Archive deployment").
#
# Allowlist, not denylist: only the files the server needs to `npm install` and
# `next build` are copied, taken from the last commit with `git archive`, so
# untracked files (.env.local, test logins, uploads) can never slip in. AI and
# project-instruction files (CLAUDE.md, docs/, .claude/, …), tests and local
# tooling stay off the server. A second pass then fails the build if any
# excluded name or a local secret value turns up in the archive anyway.
#
# Usage: npm run deploy:zip   ->   deploy/ke-app.zip
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT_DIR="$ROOT/deploy"
ZIP="$OUT_DIR/ke-app.zip"

# Paths the build needs. Anything not listed here is not shipped.
INCLUDE=(package.json package-lock.json .nvmrc next.config.ts tsconfig.json postcss.config.mjs src)
[ -d "$ROOT/public" ] && [ -n "$(git -C "$ROOT" ls-files public)" ] && INCLUDE+=(public)

# Removed from the copied tree: tests and test-only helpers, and the database
# CLI (migrations, seed, reset, create-admin), which runs from a Mac, never the server.
STRIP_FIND=(-name '*.test.ts' -o -name '*.test.tsx' -o -path './src/test' -o -path './src/db/scripts'
  -o -path './src/db/migrations' -o -path './src/db/seed.ts' -o -path './src/db/seed-data')

# Must never appear in the archive (checked after zipping).
FORBIDDEN='(^|/)(CLAUDE|AGENTS|DECISIONS|CHANGELOG|README)\.md$|\.md$|(^|/)docs/|(^|/)\.claude/|(^|/)\.agents/|(^|/)graphify-out/|(^|/)\.local-mysql/|(^|/)\.env|(^|/)\.git/|(^|/)\.github/|(^|/)node_modules/|(^|/)\.next/|(^|/)scripts/|(^|/)docker|\.local\.|(^|/)\.uploads/|(^|/)skills-lock\.json$|\.pem$'

if [ -n "$(git -C "$ROOT" status --porcelain -- "${INCLUDE[@]}")" ]; then
  echo "warning: uncommitted changes under ${INCLUDE[*]} are NOT in the archive (it is built from HEAD)." >&2
fi

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

git -C "$ROOT" archive --format=tar HEAD -- "${INCLUDE[@]}" | tar -x -C "$STAGE"
(cd "$STAGE" && find . \( "${STRIP_FIND[@]}" \) -prune -exec rm -rf {} +)

# Hostinger's build form only offers `npm run build`, and Turbopack's PostCSS worker dies in its
# sandbox (docs/06). In the archive only, `build` runs the one-worker webpack build; the repo's
# own scripts are untouched.
(cd "$STAGE" && node -e '
const fs=require("fs");const p=JSON.parse(fs.readFileSync("package.json","utf8"));
p.scripts.build=p.scripts["build:hostinger"];
fs.writeFileSync("package.json",JSON.stringify(p,null,2)+"\n");')

mkdir -p "$OUT_DIR"
rm -f "$ZIP"
(cd "$STAGE" && zip -qrX "$ZIP" .)

# --- Checks ---------------------------------------------------------------
fail=0
LIST="$(unzip -Z1 "$ZIP")"

bad_names="$(printf '%s\n' "$LIST" | grep -E "$FORBIDDEN" || true)"
if [ -n "$bad_names" ]; then
  echo "FAIL  excluded files found in archive:"; printf '  %s\n' $bad_names; fail=1
else
  echo "PASS  no excluded files (instructions, docs, AI config, env, git, tests, local tooling)"
fi

# Secret values from local env files must not appear in any shipped file.
# Values are compared, never printed. Short or placeholder-like values are skipped.
leaks=0
for f in "$ROOT"/.env "$ROOT"/.env.local "$ROOT"/.env.*.local "$ROOT"/.env.production "$ROOT"/.env.staging*; do
  [ -f "$f" ] || continue
  while IFS= read -r line; do
    case "$line" in ''|\#*) continue ;; esac
    key="${line%%=*}"; val="${line#*=}"; val="${val%\"}"; val="${val#\"}"
    [ "${#val}" -ge 12 ] || continue
    case "$val" in http://localhost*|https://staging.kitchenengineering.com.pk*|https://kitchenengineering.com.pk*|info@kitchenengineering.com.pk) continue ;; esac  # public addresses ship in the site
    if grep -rqF -- "$val" "$STAGE"; then echo "FAIL  value of $key from $(basename "$f") found in archive"; leaks=1; fi
  done < "$f"
done
# Credential-shaped strings, whatever their source (the docs placeholder user:password is allowed).
CRED='-----BEGIN [A-Z ]*PRIVATE KEY-----|mysql://[^:/@"'"'"' ]+:[^@"'"'"' ]{6,}@|re_[A-Za-z0-9]{20,}'
creds="$(grep -rnoE -- "$CRED" "$STAGE" | grep -vE 'mysql://user:password@' || true)"
if [ -n "$creds" ]; then
  echo "FAIL  credential-shaped string found in:"; printf '%s\n' "$creds" | cut -d: -f1-2 | sed "s|$STAGE/|  |"; leaks=1
fi
[ "$leaks" -eq 0 ] && echo "PASS  no local secret values or credential-shaped strings" || fail=1

# --- Summary --------------------------------------------------------------
echo
echo "Archive: ${ZIP#"$ROOT"/}  ($(du -h "$ZIP" | cut -f1 | tr -d ' '), $(printf '%s\n' "$LIST" | grep -vc '/$') files)"
printf '%s\n' "$LIST" | grep -v '/$' | awk -F/ '{ top = (NF > 2 ? $1 "/" $2 "/" : (NF > 1 ? $1 "/" : $1)); n[top]++ } END { for (t in n) printf "  %4d  %s\n", n[t], t }' | sort -k2

if [ "$fail" -ne 0 ]; then rm -f "$ZIP"; echo; echo "Archive deleted: fix the failures above."; exit 1; fi
