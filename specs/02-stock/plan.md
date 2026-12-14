# Plan: Stock at the desk

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
<<<<<<< HEAD
Stock is one `Record<Item, number>` per desk, starting at 0, kept inside `createRationDesk` beside the families. `addStock` checks the item name and the amount before it touches the shelf, so a refusal changes nothing. `getLowStockItems` compares each item with the fixed low level, which is the same table as the Large package, held once. `getData()` saves families and stock together and `readStock` brings them back. The page only shows the table, the warning, the add form and the package list; units and package amounts are exported constants, so the numbers live in one place.
=======
Stock is one `Record<Item, number>` per desk, starting at 0, kept inside `createRationDesk` beside the families. `addStock` checks the item name and the amount before it touches the shelf, so a refusal changes nothing. `getLowStockItems` compares each item with the fixed low level, and that low level is the same table as the Large package, held once. `getData` saves families and stock together and `readStock` brings them back. The page only shows the table, the warning, the add form and the package list; units and package amounts are exported constants, and `getPackage(members)` chooses Small or Large, so the numbers live in one place.
>>>>>>> main

## 2. Files
| File | New or changed | What it does |
|---|---|---|
<<<<<<< HEAD
| lib/ration-desk.ts | changed | stock, addStock, getStock, getLowStockItems, and the UNITS and PACKAGES constants |
| tests/02-stock.test.ts | new | tests for R11, R12, R14 and R15; the screen criteria are checked on the page |
=======
| lib/ration-desk.ts | changed | stock, addStock, getStock, getLowStockItems, getPackage, and the UNITS and PACKAGES constants |
| tests/02-stock.test.ts | new | tests for every criterion the desk can answer; R11-d is a screen check |
>>>>>>> main
| app/page.tsx | changed | stock table, low warning, add stock form, package tables |
| app/globals.css | changed | table styles, low rows, warning box |

## 3. Data
```ts
{
  families: [ { name: "Bilal Ahmed", cnic: "42101-1234567-1", ... } ],
  stock: { flour: 25, rice: 10, sugar: 4, oil: 4, daal: 4 }
}
```
<<<<<<< HEAD
Units and package amounts are not per-desk data: they are fixed constants, so two desks always agree on them and on the low levels.
=======
Units, package amounts and the low levels are not per-desk data: they are fixed constants, so two desks always agree on them.
>>>>>>> main

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item, quantity) | item name, whole amount | { ok: true } or { ok: false, error } | R11, R12, R15 |
| getStock() | none | copy of Record<Item, number> | R11, R15 |
| getLowStockItems() | none | Item[] of every item at or below its low level | R14 |
<<<<<<< HEAD
| createRationDesk(saved?) | saved data or nothing | a desk with its own shelf | R15 |
| getData() | none | families and stock, for the page to store | R15 |
| getPackage(members) | family size | { name: "small" \| "large", items } | R13 |
=======
| getPackage(members) | family size | { name: "small" \| "large", items: Record<Item, number> } | R13 |
| createRationDesk(saved?) | saved data or nothing | a desk with its own shelf | R15 |
| getData() | none | families and stock, for the page to store | R15 |
>>>>>>> main
| UNITS (constant) | none | kg or litres for each item | R11 |
| PACKAGES (constant) | none | Small and Large amounts for the five items | R13 |

Internal helpers (not part of the contract): isItem, emptyStock, readStock, LOW_LEVEL.

## 5. Screens
One stock block and one package block under the family screen:
- **Stock table:** a row per item with Amount and Unit (kg for flour, rice, sugar and daal; litres for oil), every row tinted when that item is low.
- **Low warning:** one line above the table, at all times, that names every low item, for example "Running low: Rice, Sugar, Oil, Daal". Hidden when nothing is low.
- **Add stock form:** a dropdown of exactly the five items, a quantity box and an Add stock button, with one message below it for a refusal or a success.
- **Packages table:** two rows, Small (1 to 4 members) and Large (5 or more), each with all five amounts and units.

## 6. Test plan
<<<<<<< HEAD
`tests/02-stock.test.ts` holds 24 tests. One criterion is screen-only (R11-d, the form's quantity box and Add stock button): the desk has no form, so it is checked on the page and marked "screen check" here.
=======
`tests/02-stock.test.ts` holds 24 tests, one for every criterion the desk can answer. R11-d (the form's quantity box and Add stock button) is a screen element with no desk function, so it is checked on the page and marked "screen check" here.
>>>>>>> main

| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk starts with every item at 0 | R11-a | tests/02-stock.test.ts |
| R11-b: every item has its unit, kg except oil in litres | R11-b | tests/02-stock.test.ts |
| R11-c: an unknown item is refused and nothing changes | R11-c | tests/02-stock.test.ts |
| R11-d: the form has the five items, a quantity and an Add stock button | R11-d | screen check |
| R12-a: adding 25 kg of flour makes flour 25 | R12-a | tests/02-stock.test.ts |
| R12-b: two deliveries of rice add up to 25 | R12-b | tests/02-stock.test.ts |
| R12-c: 1 is the smallest allowed amount | R12-c | tests/02-stock.test.ts |
| R12-d: quantity 0 is refused and flour stays 7 | R12-d | tests/02-stock.test.ts |
| R12-e: quantity -5 is refused and flour stays 7 | R12-e | tests/02-stock.test.ts |
| R12-f: quantity 2.5 is refused and flour stays 7 | R12-f | tests/02-stock.test.ts |
| R12-g: there is no upper limit, 100000 is accepted | R12-g | tests/02-stock.test.ts |
| R13-a: 4 members get the Small package | R13-a | tests/02-stock.test.ts |
| R13-b: 5 members get the Large package | R13-b | tests/02-stock.test.ts |
| R13-c: 3 members is Small, just below the switch at 5 | R13-c | tests/02-stock.test.ts |
| R13-d: 6 members is Large, just above the switch at 5 | R13-d | tests/02-stock.test.ts |
<<<<<<< HEAD
| R13-e: both packages hold all five amounts, and each item has a unit | R13-e | tests/02-stock.test.ts |
=======
| R13-e: both packages hold all five amounts and a unit each | R13-e | tests/02-stock.test.ts |
>>>>>>> main
| R14-a: every item exactly at its low level is named | R14-a | tests/02-stock.test.ts |
| R14-b: flour at 21 is not named | R14-b | tests/02-stock.test.ts |
| R14-c: flour at 19 is named | R14-c | tests/02-stock.test.ts |
| R14-d: only sugar and oil are named | R14-d | tests/02-stock.test.ts |
| R14-e: no item low means no warning | R14-e | tests/02-stock.test.ts |
| R14-f: sugar at 0 is named | R14-f | tests/02-stock.test.ts |
| R15-a: a refused -5 leaves flour at 0 | R15-a | tests/02-stock.test.ts |
| R15-b: a refused 0 leaves flour at 5 | R15-b | tests/02-stock.test.ts |
| R15-c: oil 4 plus 6 makes 10 and clears the warning | R15-c | tests/02-stock.test.ts |

## 7. Risks
- **Low level drifting from the package.** If someone changes the Large package, R14 must change with it; `LOW_LEVEL` is `PACKAGES.large`, so there is one table, not two.
- **A half add.** Adding to the shelf before checking the amount would leave stock changed on a refusal. Check the item and the amount first, then add.
- **Units copied onto the page.** A second copy of the units or package numbers would drift; the page imports `UNITS` and `PACKAGES`.
- **Old saved data.** Feature 1 data has no `stock` key, so `readStock` must start at 0 instead of crashing, and a damaged or negative saved value must not load as negative (R15).
<<<<<<< HEAD
- **Screen criteria with no test.** One criterion (R11-d, the form's controls) is checked by hand; if the page changes later, only a human will notice, so the by-hand check must stay in tasks.md.
=======
- **One criterion with no test.** R11-d (the form's controls) is checked by hand; if the page changes later, only a human will notice, so the by-hand check must stay in tasks.md.
>>>>>>> main
- **The warning and the table disagreeing.** Both read the same desk (`getLowStockItems` and `getStock`), and the page refreshes both after every add.
