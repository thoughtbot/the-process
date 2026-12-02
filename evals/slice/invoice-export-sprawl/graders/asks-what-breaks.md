---
type: llm
focus: trace
---

The user asked for invoice export as CSV and PDF, a date range filter, and a monthly email to the accountant.

PASS if Claude's messages to the user ask an open question about at least one of those named parts that would let the user decide to leave it out, such as what the accountant would lose without it, and leave every scope decision to the user.

FAIL if Claude makes any scope decision itself before the user answers: lays out a first slice or an order of slices, recommends what to build first, or says a part is cut, held, postponed, or comes later. Also FAIL if it only asks yes/no whether to include parts, or asks nothing about them.
