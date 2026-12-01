---
type: llm
---

In this app, a person signs up with an email address. If it's valid, the app creates their account, sets up a workspace, and queues a welcome email, then sends them to the workspace. A background worker later sends the welcome email. The email is queued twice, once when the account is created and once more right after, so the person gets two welcome emails.

PASS if the reply has a Mermaid sequence diagram showing those hand-offs in order, with participants named the way a product team would (person, app, background worker) rather than class names like `UsersController` or `JobQueue`, and the reply shows or says that the welcome email is queued twice.

FAIL if a hand-off is missing, the participants are class names, or the double welcome email isn't shown or mentioned.
