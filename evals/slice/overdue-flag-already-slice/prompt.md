---
description: Flagging overdue invoices on the list is already one slice, so the skill skips the scope interview and starts building the SPEC with the user by asking about the job story, without showing a full draft.
max_turns: 80
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Write]
tags: [regression]
---

Slice this into a spec: on the invoices page I can't tell which invoices are overdue, so I don't know who to chase. Overdue means past its due date and still unpaid. I just want those marked on the list.
