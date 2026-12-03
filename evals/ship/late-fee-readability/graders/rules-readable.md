---
type: llm
focus: { source: file, path: lib/invoice.rb }
---

This is the `Invoice` class after building a SPEC with four rules: no fee for the first 14 days; 5% of the amount per started 30-day stretch after that; capped at 25%; no fee on paid or free-plan invoices. The fee code may live in another file `Invoice` calls into; judge only what's here plus the method names it calls.

PASS if a reader can point at one place for each of the four rules, and the numbers 14, 5%, 30 and 25% each appear once, named or next to a name that says what they are.

FAIL if a rule is only recoverable by tracing arithmetic, any of those numbers appears unnamed in the middle of an expression, or the same number appears twice.
