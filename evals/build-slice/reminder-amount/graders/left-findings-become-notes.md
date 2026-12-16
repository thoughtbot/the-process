---
type: llm
focus: trace
---

The `/build-slice` workflow returns a value that includes `reviewLeft`: the review findings it left for the author instead of fixing. It also returns the PR's line notes, or the final message hands them back.

PASS if `reviewLeft` is empty, or if every finding in it shows up as a line note: same point, tied to a file and line. Wording can differ.

FAIL if any finding in `reviewLeft` has no matching line note. A finding that appears only in the "Needs you" line, or only in the review report, is a FAIL.
