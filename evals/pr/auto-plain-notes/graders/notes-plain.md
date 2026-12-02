---
type: llm
---

Line notes are the comments the reply ties to a file and line, like `app/models/order.rb:4`. Each starts with a label like `**Risk:**`. Judge each note's sentences. Skip its label, any diagram or table, and the line naming the model.

PASS if every note is written in everyday words a support lead could follow: no names in backticks, and no programmer words like callback, after_save, mailer, enqueue, column, or migration.

FAIL if any note uses one, quoting it, or there are no notes.
