---
description: The booking rules are settled, so the session skips the interview and replies with a picture and decisions. The live table has no unique index and its export already has a double booking, which would stop one from being added.
max_turns: 60
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Bash, Write]
---

Can you do an architecture session on how a member books a class? It's live today, and db/exports/bookings.csv is last night's production export.

The rules: one booking per member per class, and never more bookings than spots. If the class is full they see "Class is full", and there's no waitlist. They can cancel up to 2 hours before it starts, which frees the spot, and they can book again after cancelling. New: booking opens 7 days ahead at 6am, the gym's local time. We have gyms in Boston and Denver.

I'm sharing this with the team in ten minutes, so don't interview me. Put anything you're unsure of at the end.
