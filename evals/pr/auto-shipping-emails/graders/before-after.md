---
type: llm
---

The branch adds a shipped date to orders and emails the customer when an order ships. Before it, nothing happens when an order ships.

Judge only the PR body, the description the reply hands back, usually in a fenced block.

PASS if the body has two pictures of the same kind, one marked before and one after: two Mermaid diagrams of the same type, or two tables. The before shows no shipped email, and the after shows the customer getting one when the order ships.

FAIL if there's only one picture, they're different kinds, neither is marked before or after, the after leaves out the shipped email, or there is no body.
