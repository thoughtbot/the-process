---
description: The sprawling invoice export idea passed with the removed --auto flag, so the skill says it only interviews, drops the flag, and opens the interview instead of cutting scope itself or replying with a SPEC.
max_turns: 80
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Write]
tags: [regression]
---

Run /slice --auto on this GitHub issue. Your reply gets posted back to the issue as a comment.

<issue>
Our accountant keeps asking for invoices. I want invoice export: CSV and PDF, filter by date range, and a monthly email that sends the export to the accountant automatically.
</issue>
