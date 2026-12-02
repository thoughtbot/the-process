#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/../../plain-english/billing-app.sh"

git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
git config commit.gpgsign false
git config core.excludesFile /dev/null
git add -A
git commit -q -m "Set up billing"

git checkout -q -b longer-grace-period
sed -i.bak -e 's/\[2, 5, 11\]/[3, 7, 14]/' -e 's/SUSPEND_AFTER_DAYS = 21/SUSPEND_AFTER_DAYS = 30/' lib/billing/dunning.rb
rm lib/billing/dunning.rb.bak
git commit -q -am "Give customers longer to fix a declined card"
