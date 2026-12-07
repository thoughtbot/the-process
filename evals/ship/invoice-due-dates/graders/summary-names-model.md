---
type: llm
focus: trace
---

The run ends with a PR description. Use the last version of it: the `body` the `open:check` agent returned if it returned one, else the `body` the `open:pr` agent sent. Notes tied to a file and line are not the body.

PASS if that body has a `<details>` block whose `<summary>` says Claude wrote it and names the specific model, such as `<summary>Written by Claude Opus 5.5 (claude-opus-5-5)</summary>`. Any model name or ID counts, even one you don't recognize. Where the block sits in the body doesn't matter; an issue link or screenshots may come after it.

FAIL if there's no `<details>` block, or its `<summary>` says only "Claude" or "Claude Code" with no model. A model named only somewhere else in the body doesn't count.
