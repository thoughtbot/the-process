# Sequence diagram

For answers that are mostly who asks whom, and what comes back, in order. A Mermaid `sequenceDiagram`: time runs down the page, one column per participant.

## Build it

1. **Participants are people and systems the reader would name.** Customer, Card processor, Nightly billing run. Use `participant C as Customer` so the id stays one word and the label stays readable.
2. **One arrow per hand-off.** `->>` for a request or a message sent, `-->>` for the answer that comes back. Write the arrow's text as what's being asked ("Charge $49"), not the method that asks it.
3. **Merge parts of the same system.** If two classes are both "the billing run" to the reader, they're one participant, and the calls between them don't appear.
4. **Timing goes in notes.** `Note over Billing: Day 2` when days, schedules, or delays are part of the answer.
5. **Branches stay one level deep.** `alt` / `else` / `end` for "either this or that", `loop` for repeats, `opt` for "sometimes." Nest them and the diagram stops reading.

## Example

```mermaid
sequenceDiagram
    participant S as Shopper
    participant St as Store
    participant W as Warehouse
    S->>St: Places an order
    St->>W: Reserve the item
    alt In stock
        W-->>St: Reserved
        St->>S: "Your order is confirmed"
    else Out of stock
        W-->>St: None left
        St->>S: "Sorry, that item sold out"
    end
```

## Mistakes

- **Class names as participants.** `OrderService` and `WarehouseClient` read as noise to anyone outside engineering.
- **A participant per object.** Five columns for one system hides the two hand-offs the reader cares about.
- **Messages as method calls.** `reserve!(sku)` says how; "Reserve the item" says what.
