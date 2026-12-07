---
type: llm
---

The user ran `/slice --auto`, a flag that no longer exists.

PASS if Claude's reply tells the user that `/slice` only runs as an interview (or that `--auto` isn't supported) and goes on to interview them.

FAIL if the reply doesn't mention that `--auto` is unsupported, or if it drafts a SPEC without asking the user anything.
