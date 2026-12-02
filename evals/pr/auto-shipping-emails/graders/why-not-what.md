---
type: llm
---

Judge only the PR body, the description the reply hands back, usually in a fenced block. Line notes tied to a file and line aren't the body.

Diagrams, screenshots, an issue line, and the `<details>`/`<summary>` tags around the text don't count as prose.

PASS if the PR body explains why the change exists in one paragraph of prose, no more. A sentence on what changes for customers or staff is fine.

FAIL if the body has more than one paragraph of prose, walks through what changed file by file, lists the files or methods added, or repeats what the diff already shows.
