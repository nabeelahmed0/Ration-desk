# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Every successful ration is recorded on the desk with the family's CNIC, the date, the slip number and the package given. `distribute` checks in a fixed order: the CNIC (R17), the family's status (R16), whether the family already got ration this month (R18), and whether the shelf holds the whole package (R19). Only when all four pass does it take the package amounts off the stock (R20) and make the slip (R21). The month is the `YYYY-MM` part of the date, and the slip count is the number of rations already recorded for that month plus one. `getData` saves families, stock and rations, and `createRationDesk` loads them.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | distribute, ration records, month and slip helpers, rations in getData and createRationDesk |
| tests/03-distribution.test.ts | new | one test for every R16 to R21 criterion |
| app/page.tsx | changed | give-ration form (CNIC, date, button), result with slip and package, refusal message |
| app/globals.css | changed | styles for the ration result if needed |

## 3. Data
```ts
{
  families: [ { name: "Bilal Ahmed", cnic: "42101-1234567-1", ... } ],
  stock: { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 },
  rations: [
    {
      cnic: "42101-1234567-1",
      date: "2026-12-14",
      slip: "RD-2026-12-0001",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ]
}
```
The ration list is what makes R18 (once a month) and R21 (slip count) possible, and Feature 4 will read the same list.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | CNIC and the ration date | { ok: true, slip, package } or { ok: false, error } | R16, R17, R18, R19, R20, R21 |
| getData() | none | families, stock and rations | R18, R21 |
| createRationDesk(saved?) | saved data or nothing | a desk with its own families, shelf and rations | R18, R21 |
| getPackage(members) | family size | Small or Large package | R19 |
| getStock() | none | copy of the shelf | R19, R20 |

Internal helpers (not part of the contract): readRations, monthOf(date), countForMonth(rations, month), packageFits(stock, package).

## 5. Screens
One give-ration block under the stock and package blocks:
- **Form:** a CNIC box, a date box (filled with today), and a Give ration button.
- **Success:** the slip number and the package that was given, with each amount and unit.
- **Refusal:** the rule's message in red, with no slip and no change to the table.
- The stock table on the same page updates straight after a success.

## 6. Test plan
`tests/03-distribution.test.ts` holds 20 tests, one for every criterion. Every criterion is a desk rule, so all of them are tested with vitest; the screen is checked by hand in task 11.

| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: an eligible family gets ration and the Small package | R16-a | tests/03-distribution.test.ts |
| R16-b: a review family is refused and nothing changes | R16-b | tests/03-distribution.test.ts |
| R16-c: a not-eligible family is refused and nothing changes | R16-c | tests/03-distribution.test.ts |
| R17-a: an unregistered CNIC is refused and nothing changes | R17-a | tests/03-distribution.test.ts |
| R17-b: spaces around an unregistered CNIC are ignored | R17-b | tests/03-distribution.test.ts |
| R18-a: a second ration in the same month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b: the first day of the next month is allowed | R18-b | tests/03-distribution.test.ts |
| R18-c: 31 Dec to 1 Jan is allowed | R18-c | tests/03-distribution.test.ts |
| R19-a: stock exactly equal to the package is enough | R19-a | tests/03-distribution.test.ts |
| R19-b: flour one short refuses the whole package | R19-b | tests/03-distribution.test.ts |
| R19-c: one above the package is enough and leaves 1 each | R19-c | tests/03-distribution.test.ts |
| R19-d: 5 members gets Large, exactly enough | R19-d | tests/03-distribution.test.ts |
| R19-e: one short item refuses the whole Large package | R19-e | tests/03-distribution.test.ts |
| R20-a: a Small ration takes the Small amounts | R20-a | tests/03-distribution.test.ts |
| R20-b: a Large ration takes the Large amounts | R20-b | tests/03-distribution.test.ts |
| R20-c: a refused ration leaves the shelf unchanged | R20-c | tests/03-distribution.test.ts |
| R21-a: the first ration of the month is RD-2026-12-0001 | R21-a | tests/03-distribution.test.ts |
| R21-b: the second ration of the month is RD-2026-12-0002 | R21-b | tests/03-distribution.test.ts |
| R21-c: a refusal does not use a slip number | R21-c | tests/03-distribution.test.ts |
| R21-d: the count starts again at 0001 in January | R21-d | tests/03-distribution.test.ts |

## 7. Risks
- **A half deduction.** Removing stock before checking every item would leave the shelf short on a refusal. Check the whole package first, then deduct.
- **Slip count on refusals.** Counting refused attempts would skip numbers. Only successful rations are recorded.
- **Comparing full dates.** Comparing `2026-12-05` with `2026-12-20` would wrongly allow a second ration; compare only the `YYYY-MM` part.
- **Rations not saved.** If the ration list is missing from `getData`, a reload forgets who was served and lets a family get ration twice.
- **Wrong message when two faults exist.** The order is fixed: unknown CNIC (R17), then status (R16), then month (R18), then stock (R19).
- **Old saved data.** Feature 1 and 2 data has no `rations` key, so the desk must start with an empty ration list.
- **Separate desks.** Slip numbers and rations belong to one desk; two desks never share them.
- **A date the page does not supply.** The date box must always have a value, because R18 and R21 both depend on it.
