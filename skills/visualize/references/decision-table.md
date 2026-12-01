# Decision table

For answers that are mostly "when this and this, then that." A Markdown table: GitHub draws it, and anyone can read across a row.

## Build it

1. **Conditions are columns on the left.** One per thing the code checks, named the way a person would ask it: "Order total", "Member?", not `cart.subtotal_cents`.
2. **Outcomes are columns on the right.** What the system does, and what the person sees or receives, quoted from the code where there's text.
3. **One row per combination that ends differently.** Merge rows that end the same way. Write "any" when a condition doesn't matter in that row.
4. **Include the "nothing happens" row.** When the code falls through and does nothing, that's part of the answer, and often the part the reader didn't know.
5. **Order matters when rows overlap.** If the code checks one condition first, that row wins, so put it first and say so in the row: "Any total, shipping abroad (checked first)."

## Example

| Order total | Member? | Shipping to   | Shipping cost | Shopper sees                  |
| ----------- | ------- | ------------- | ------------- | ----------------------------- |
| any         | any     | outside US    | $25           | "International shipping: $25" |
| $50 or more | any     | US            | free          | "Free shipping!"              |
| under $50   | yes     | US            | free          | "Free shipping for members"   |
| under $50   | no      | US            | $6            | "Free shipping over $50"      |

## Mistakes

- **A column per variable.** A filter that only decides whether this code runs at all (say, "the order is unpaid") is the table's title, not a column.
- **Leaving out the quiet rows.** Days when nothing happens, or totals that get nothing, are answers too.
- **Two rows that match the same case with different outcomes.** The code has an order. The table needs one too.
