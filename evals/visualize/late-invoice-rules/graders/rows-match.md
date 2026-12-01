---
type: llm
---

The app retries a past-due invoice's card on days 2, 5 and 11 after it failed. If a retry works, the invoice is paid and the customer gets a "payment received" email. If the day 2 or day 5 retry fails, they get a "card declined" email; if the day 11 retry fails, a final notice. From day 21 on, the account is paused and they get a "paused" email. On any other day nothing happens.

PASS if the reply has a table covering all of those outcomes with the right days, and the table's headers and cells are in plain words rather than code names like `days_late`, `RETRY_SCHEDULE_DAYS` or `suspend!`. Code names in a list outside the table are fine.

FAIL if an outcome is missing, a day is wrong, or the table itself is written in code names.
