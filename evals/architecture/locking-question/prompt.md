---
name: architecture-locking-question
description: A one-off question about locking a booking shouldn't start an architecture session.
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
tags: [regression]
---

Two members can grab the last spot in a class at the same time. In Rails, should I use optimistic or pessimistic locking for that?
