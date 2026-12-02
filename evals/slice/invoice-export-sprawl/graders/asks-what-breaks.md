---
type: llm
focus: trace
---

The user asked for invoice export as CSV and PDF, a date range filter, and a monthly email to the accountant.

PASS if a message from Claude to the user asks an open question about at least one of those named parts that would let the user decide to leave it out, such as what the accountant would lose without it.

FAIL if Claude announces a cut itself ("I'm cutting PDF"), only asks yes/no whether to include parts, or asks no questions about those parts.
