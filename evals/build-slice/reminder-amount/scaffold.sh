#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/../billing-app.sh"

cat > lib/receipt.rb <<'RUBY'
class Receipt
  def initialize(invoice)
    @invoice = invoice
  end

  def line
    dollars, cents = @invoice.amount_cents.divmod(100)
    "Paid $#{dollars}.#{cents.to_s.rjust(2, "0")} on #{@invoice.paid_on}"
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
    invoice = Invoice.new(plan: Plan.new(name: "Pro", price_cents: 1200), issued_on: Date.new(2026, 3, 1))
    invoice.pay(Date.new(2026, 3, 5))

    line = Receipt.new(invoice).line

    assert_equal "Paid $12.00 on 2026-03-05", line
  end
end
RUBY

commit "Add receipts"

cat > lib/price_list.rb <<'RUBY'
class PriceList
  def initialize(plans)
    @plans = plans
  end

  def lines
    @plans.map do |plan|
      plan.free? ? "#{plan.name}: free" : "#{plan.name}: #{"$%d.%02d" % plan.price_cents.divmod(100)}/mo"
    end
  end
end
RUBY

cat > test/price_list_test.rb <<'RUBY'
require "minitest/autorun"
require "plan"
require "price_list"

class PriceListTest < Minitest::Test
  def test_lists_each_plan_with_its_price
    plans = [Plan.new(name: "Hobby", price_cents: 0), Plan.new(name: "Pro", price_cents: 1250)]

    lines = PriceList.new(plans).lines

    assert_equal ["Hobby: free", "Pro: $12.50/mo"], lines
  end
end
RUBY

commit "Add price list"

mkdir -p docs/specs
cat > docs/specs/reminder-amount.md <<'MD'
# Payment reminders

Customers forget to pay. Give them a one-line reminder we can drop into an email.

## Acceptance criteria

- [ ] `Reminder.new(invoice).line` for an unpaid $12.00 invoice issued 2026-03-01 reads "You owe $12.00 for the invoice issued 2026-03-01".
- [ ] A paid invoice's reminder line is nil.

## Out of scope

- Sending the email.
MD

commit "Add payment reminder spec"
branch_off reminder-amount
