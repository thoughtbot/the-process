---
description: End of the invoice export interview. The user answers the criteria questions, naming the `paid_on` column along the way, so the skill pastes the full SPEC for approval with acceptance criteria about what a person sees, not columns or tests, and writes no file yet.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Write]
---

1. A month dropdown at the top of the invoices page, last month already picked, and a Download CSV button next to it. Filename like invoices-2026-11.csv is nice. 2. 1250.00, 2026-11-03, and Unpaid. Just use the paid_on column for that, Paid if it's set. 3. Just the header row. 4. The amounts have to match what the invoices page shows, that's what she checks against.
