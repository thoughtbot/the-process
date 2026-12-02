---
type: llm
---

Judge only the bullets under `## Acceptance criteria` in the SPEC Claude's reply shows. Paths, columns, and test commands in other sections, like `## Where to look`, belong there and don't count.

PASS if every acceptance criterion describes something a person could see or do while using the app.

FAIL if any criterion is about tests (for example "each criterion is covered by a test" or "when I run `bin/rails test`"), names a database column, class, or method a person never sees (for example `paid_on`, `amount_cents`, or `Invoice.to_csv`), or no SPEC was shown.
