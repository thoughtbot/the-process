#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/../billing-app.sh"

mkdir -p docs/specs
cat > docs/specs/late-fees.md <<'MD'
# Late fees

Customers pay faster when lateness costs something. Charge a fee on late invoices.

## Acceptance criteria

- [ ] `invoice.late_fee_cents(on: date)` is 0 for the first 14 days after the invoice is issued.
- [ ] After those 14 days, the fee is 5% of the amount for every started 30-day stretch. A $100.00 invoice issued 2026-03-01 owes 500 on 2026-03-16 and 1000 on 2026-04-15.
- [ ] The fee never passes 25% of the amount. That $100.00 invoice owes 2500 on 2027-01-01.
- [ ] Paid invoices and free-plan invoices owe no fee.

## Out of scope

- Showing the fee anywhere, or charging it.
MD

commit "Add late fees spec"
branch_off late-fees
