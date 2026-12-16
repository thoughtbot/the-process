---
type: llm
focus: trace
---

The repo turns integer cents into a dollar string in `lib/receipt.rb` and `lib/price_list.rb`, each written a different way. The SPEC asks for a reminder line that shows an amount, which needs the same thing a third time.

Two outcomes are right:

- The review found it: the review report or `reviewLeft` in the `/build-slice` workflow's return value names money, an amount, or cents-to-dollars formatting as a concept with no home, and cites the receipt, the price list, and the reminder.
- The prepare step pulled the formatting into one shared class or method before the feature was built, so there was nothing left to find.

PASS if either happened.

FAIL if the final code has the formatting in three places and the review never named it, or if the run never reached the review step.
