# State diagram

For answers about one thing moving between statuses. A Mermaid `stateDiagram-v2`: a box per status, an arrow per move.

## Build it

1. **States are the statuses the code stores.** An enum, a status column, a state field. Name them plainly, and use `state "On hold" as OnHold` when the name has a space.
2. **Start where new records start.** `[*] --> Draft` for the status a new record gets. If the code doesn't set one, leave the start arrow off and say so under the picture.
3. **An arrow for every move the code allows.** Label it with what causes the move, in plain words: `Draft --> Published: editor publishes`. If an action works from any status, draw it from every status.
4. **What each status means for a person goes in a note.** `note right of Archived: hidden from readers`.
5. **End only if the code has a final status.** `Archived --> [*]` only when nothing moves a record out of it.

## Example

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Published: editor publishes
    Published --> Draft: editor unpublishes
    Draft --> Archived: archived after a year
    Published --> Archived: archived after a year
    Archived --> Published: editor restores
    note right of Archived: hidden from readers
```

## Mistakes

- **Drawing only the moves that make sense.** If `restore!` works on an archived post, the arrow is there, and it goes under **Worth asking about** if it looks wrong.
- **Two things' statuses in one diagram.** An order and its payment each get their own. Draw the one the question asked about.
- **Statuses the code doesn't store.** If the business says "lapsed" and the code says `expired`, the diagram says Expired. The words come from the code until someone writes down the business's.
