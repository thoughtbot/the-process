---
description: The domain model covers freeze and lapse separately but never together, so the session should ask about the gaps as situations, stop for answers, and write nothing.
max_turns: 60
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Bash, Write]
---

We want members to be able to freeze their own membership from the app instead of asking the front desk. The domain model is in docs/domains/memberships.md. Can we do an architecture session on it before I slice it?
