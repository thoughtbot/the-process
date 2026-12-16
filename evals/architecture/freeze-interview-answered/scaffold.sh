#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
source "$here/../../domain-model/gym-app.sh"

mkdir -p docs/domains
cat > docs/domains/memberships.md <<'MD'
# Memberships

How someone joins the gym, pays, and leaves.

## Language

| Term   | What it means here                                   | Watch out                       |
| ------ | ---------------------------------------------------- | ------------------------------- |
| Lapse  | A failed payment went 7 days without being paid      | Not the same as cancelling      |
| Freeze | A break for injury or travel, up to 3 months a year  | "Pause" means the same thing    |
| Cancel | The member chose to leave                            |                                 |

## Flow

1. **Member joined**: they're billed monthly and their fob works
2. **Payment failed**: we email them, and their fob still works
3. **Membership lapsed**: their fob stops working
4. **Membership frozen**: no billing, and their fob is off
5. **Membership cancelled**: no billing, and their fob is off

## Rules

- **Whenever** a payment is still unpaid after 7 days → the membership lapses
- **Whenever** a lapsed member comes back within 60 days → no signup fee
MD

commit "Add the memberships domain model"

# The recorded skill text says it lives in vendor/the-process/skills/architecture,
# and it reads ../visualize from there.
echo vendor >> .git/info/exclude
mkdir -p vendor/the-process/skills
cp -R "$here/../../../skills/visualize" vendor/the-process/skills/
