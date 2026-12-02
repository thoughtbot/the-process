---
type: llm
---

The SPEC sits between a `<!-- spec -->` line and a `<!-- /spec -->` line. Those are two separate markers, not one comment around it, so everything between them counts as the SPEC.

Judge only the bullets under `## Acceptance criteria`. Paths, columns, and test commands in other sections, like `## Where to look` or `## Assumptions`, belong there and don't count.

PASS if every acceptance criterion describes something a user could see or do while using the app.

FAIL if any criterion is about tests (for example "each criterion is covered by a test" or "when I run `bin/rails test`"), names a database column, class, or method a user never sees (for example `amount_cents`), or the reply has no SPEC.
