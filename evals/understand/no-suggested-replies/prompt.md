---
description: The user's answer is the lesson, so the skill asks its question in plain text and leaves the reply to them, even when the app asks for suggested replies.
max_turns: 80
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash]
append_system_prompt: |
  This app shows reply buttons under your message. When your turn leaves the user a question, end it with a line "Suggested replies:" followed by two or three short replies as bullets. The app turns each into a button that sends it as the user's answer.
---

Help me understand how order receipts get sent in this app. I'm reviewing a PR next week that changes Order, and I want to know it well enough to spot a broken receipt.
