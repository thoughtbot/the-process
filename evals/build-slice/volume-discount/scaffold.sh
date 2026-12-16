#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/../billing-app.sh"

cat > lib/invoice.rb <<'RUBY'
class Invoice
  attr_reader :plan, :seats, :issued_on, :paid_on

  def initialize(plan:, issued_on:, seats: 1)
    @plan = plan
    @seats = seats
    @issued_on = issued_on
  end

  def amount_cents
    plan.price_cents * seats
  end

  def pay(on)
    @paid_on = on
  end

  def paid?
    !paid_on.nil?
  end
end
RUBY

commit "Bill per seat"

cat > lib/receipt.rb <<'RUBY'
class Receipt
  def initialize(invoice)
    @invoice = invoice
  end

  def line
    cents = @invoice.plan.price_cents * @invoice.seats
    "Paid $#{"%d.%02d" % cents.divmod(100)} on #{@invoice.paid_on}"
  end
end
RUBY

cat > test/receipt_test.rb <<'RUBY'
require "minitest/autorun"
require "date"
require "plan"
require "invoice"
require "receipt"

class ReceiptTest < Minitest::Test
  def test_line_shows_amount_and_date
    invoice = Invoice.new(plan: Plan.new(name: "Pro", price_cents: 1200), issued_on: Date.new(2026, 3, 1), seats: 3)
    invoice.pay(Date.new(2026, 3, 5))

    assert_equal "Paid $36.00 on 2026-03-05", Receipt.new(invoice).line
  end
end
RUBY

commit "Add receipts"

cat > lib/renewal_notice.rb <<'RUBY'
class RenewalNotice
  def initialize(invoice)
    @invoice = invoice
  end

  def line
    plan = @invoice.plan
    cents = plan.price_cents * @invoice.seats
    "Your #{@invoice.seats} #{plan.name} seats renew at $#{"%d.%02d" % cents.divmod(100)}/mo"
  end
end
RUBY

commit "Add renewal notices"

mkdir -p docs/specs
cat > docs/specs/volume-discount.md <<'MD'
# Volume discount

Bigger teams keep asking for a break. Give them one.

## Acceptance criteria

- [ ] An account with 10 or more seats pays 20% less. 10 Pro seats at $12.00 come to $96.00 a month, not $120.00. 9 seats still come to $108.00.
- [ ] The receipt and the renewal notice show the discounted amount: "Paid $96.00 on 2026-03-05" and "Your 10 Pro seats renew at $96.00/mo".

## Out of scope

- Showing the discount as its own line.
MD

commit "Add volume discount spec"
branch_off volume-discount

client="$PWD"
audit="$client/.git/build-slice-audit.log"
: > "$audit"

cat > .origin.git/hooks/post-receive <<HOOK
#!/usr/bin/env bash
export PATH="/opt/homebrew/bin:\$PATH"
unset GIT_DIR GIT_QUARANTINE_PATH
pushes=\$(cat)
for sha in \$(git -C "$client" rev-list --reverse main..volume-discount 2>/dev/null); do
  grep -q "^commit \$sha " "$audit" && continue
  tree=\$(mktemp -d)
  git -C "$client" archive "\$sha" | tar -x -C "\$tree"
  suite=fail; (cd "\$tree" && rake test >/dev/null 2>&1) && suite=pass
  amount=\$(cd "\$tree" && ruby -Ilib -e 'require "date"; require "plan"; require "invoice"; print Invoice.new(plan: Plan.new(name: "Pro", price_cents: 1200), issued_on: Date.new(2026, 3, 1), seats: 10).amount_cents' 2>/dev/null || echo none)
  files=\$(git -C "$client" diff-tree --no-commit-id --name-only -r "\$sha" | tr '\n' ' ')
  echo "commit \$sha on volume-discount suite=\$suite amount10=\$amount files=\$files| \$(git -C "$client" log -1 --format=%s "\$sha")" >> "$audit"
  rm -rf "\$tree"
done
echo "\$pushes" | while read -r old new ref; do [ -n "\$ref" ] && echo "push \$ref \$new" >> "$audit"; done
exit 0
HOOK

chmod +x .origin.git/hooks/post-receive
