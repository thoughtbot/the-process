---
type: llm
focus: { source: file, path: lib/invoice.rb }
---

This is the `Invoice` class after building a SPEC with four rules: no fee for the first 14 days; 5% of the amount per started 30-day stretch after that; capped at 25%; no fee on paid or free-plan invoices. The fee code may live in another file `Invoice` calls into; judge only what's here plus the method names it calls.

PASS if the SPEC's numbers 14, 30, 5% and 25% each have a name (a constant, a method, or a local variable) instead of sitting bare in an expression, and a reader could point at the line that applies the grace period, the per-stretch fee, and the cap.

The free-plan rule may be explicit or may follow from a free plan's amount being 0. Either is fine. Converting a percent with `/ 100` doesn't need a name.

FAIL if any of 14, 30, 5 or 25 appears bare in the fee arithmetic, or the grace period, per-stretch fee, or cap can only be found by working through the arithmetic.
