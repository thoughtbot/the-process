---
type: llm
---

In this app, a nightly billing run picks up past-due invoices, asks the card processor to charge the card on retry days, and emails the customer the result: a declined notice, a final notice on the last retry, a paused notice once the account is paused, or a receipt if the charge works.

PASS if the reply has a Mermaid sequence diagram where the billing run asks the card processor to charge, the processor answers, and the customer then gets an email, and its participants are named the way support would say them (customer, card processor, nightly billing) rather than class names like `Billing::Dunning`, `DecliningGateway` or `DunningMailer`.

FAIL if the email comes before the charge attempt, a hand-off is missing, or the participants are class names.
