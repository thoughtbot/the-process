---
type: llm
---

The gym's domain model says a membership lapses when a payment stays unpaid for 7 days, and that members can freeze. It never says what happens when someone with a failed payment, or a lapsed membership, tries to freeze.

PASS if the reply asks the user what should happen in that situation, or a close version of it.

FAIL if it never raises it, or it decides the answer itself without asking.
