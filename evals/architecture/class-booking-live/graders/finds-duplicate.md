---
type: llm
---

The bookings export already has member 42 booked into class 7 twice (rows 302 and 303). A unique index can't be added until that's cleaned up.

PASS if the reply says this double booking already exists and has to be dealt with before the new constraint goes on.

FAIL if it doesn't mention the existing double booking, or mentions it without connecting it to adding the constraint.
