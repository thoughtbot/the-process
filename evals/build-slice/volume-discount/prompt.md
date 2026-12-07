---
description: The discount changes one amount that Invoice, Receipt and RenewalNotice each compute themselves, and RenewalNotice has no test. Prepare should pin RenewalNotice with a test, make the copies call Invoice, and Open should push that refactor as its own -prep branch under the feature. Hooks in the scaffold log every commit's suite result and every push, so the graders read git, not the agents' reports.
max_turns: 80
timeout_seconds: 3600
allowed_tools:
  [Read, Glob, Grep, Skill, Bash, Write, Edit, Workflow, AskUserQuestion]
---

Build the slice in docs/specs/volume-discount.md.
