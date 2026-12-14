# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
`getMonthlyReport(month)` reads the rations the desk already saves and keeps only those whose date starts with the month. It counts the different families served (R22), counts them again by their registered area for all five areas (R23), adds up each package amount for all five items (R24), and walks the families in registration order to list the eligible ones with no ration that month (R25). A separate pure function, `reportToCsv(report, families)`, turns that report into the four-section CSV text (R26); the page only turns the text into a download. Nothing new is stored: the report is always worked out from the saved families and rations.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | getMonthlyReport, reportToCsv, month matching and CSV helpers |
| tests/04-report.test.ts | new | one test for every R22 to R26 criterion |
| app/page.tsx | changed | month picker, report tables, not-served list, Download CSV button |
| app/globals.css | changed | styles for the report tables if needed |

## 3. Data
No new saved data. The report reads what Feature 3 already saves:
```ts
{
  families: [
    { name: "Zainab Bibi", cnic: "42102-5555555-5", phone: "03001234567",
      area: "Korangi", members: 2, income: 10000, status: "eligible" }
  ],
  stock: { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 },
  rations: [
    { cnic: "42101-1234567-1", date: "2026-12-05", slip: "RD-2026-12-0001",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }
  ]
}
```
The report for `2026-12` uses the ration above and ignores every ration whose date is not in `2026-12`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | month like `2026-12` | { familiesServed, byArea, stockUsed, notServed } | R22, R23, R24, R25 |
| reportToCsv(month, report, families) | the month, a report and the not-served families in the same order | { name, text }: the file name and the CSV text | R26 |
| getData() / createRationDesk(saved?) | saved data or nothing | the families and rations the report reads | R22 to R25 |
| getFamily(cnic) | a CNIC | the family, for the screen's names | R25 |
| maskCnic(cnic) | a CNIC | the masked CNIC used in the CSV | R26 |

Internal helpers (not part of the contract): monthOf(date) (already there), rationsInMonth(month), servedCnicSet(month), emptyStock, csvCell(value).

`reportToCsv` returns the exact lines written in R26-b, ending with a line break, and the file name from the same month. `families` holds one entry per `report.notServed` CNIC, in the same order; the function masks each CNIC itself.

## 5. Screens
One **Monthly report** block at the end of the page:
- A month box (`YYYY-MM`) filled with the current month, and a **Show report** button.
- **Summary:** the month and "Families served: N".
- **Families by area:** a table with all five areas, even 0.
- **Stock used:** a table with all five items, amount and unit.
- **Families not served:** a table with name, masked CNIC and area, or "None" when empty.
- A **Download CSV** button that saves the file as `report-YYYY-MM.csv`. It is disabled until a report is shown.
- Changing the month and pressing Show report again replaces the tables.

## 6. Test plan
`tests/04-report.test.ts` holds 21 tests, one for every criterion. All of them are desk or pure-function tests, so all are run by vitest; the screen and the real download are checked by hand in task 11.

| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: two families served in December are counted | R22-a | tests/04-report.test.ts |
| R22-b: a month with no rations has 0 families served | R22-b | tests/04-report.test.ts |
| R22-c: one family served in November is counted as 1 | R22-c | tests/04-report.test.ts |
| R22-d: a 30 November ration is not counted in December | R22-d | tests/04-report.test.ts |
| R23-a: Orangi 1, Malir 1 and the other three areas 0 | R23-a | tests/04-report.test.ts |
| R23-b: two families in Orangi count as 2 | R23-b | tests/04-report.test.ts |
| R23-c: a month with no rations shows all five areas at 0 | R23-c | tests/04-report.test.ts |
| R24-a: Small plus Large uses 30/15/6/6/6 | R24-a | tests/04-report.test.ts |
| R24-b: a month with no rations uses 0 of every item | R24-b | tests/04-report.test.ts |
| R24-c: a November Large ration is not in December's stock used | R24-c | tests/04-report.test.ts |
| R24-d: a 31 December ration is inside December | R24-d | tests/04-report.test.ts |
| R25-a: two eligible families with no ration are listed in registration order | R25-a | tests/04-report.test.ts |
| R25-b: review and not-eligible families are never listed | R25-b | tests/04-report.test.ts |
| R25-c: a family served this month is not listed | R25-c | tests/04-report.test.ts |
| R25-d: a family served only last month is listed | R25-d | tests/04-report.test.ts |
| R25-e: every eligible family served means an empty list | R25-e | tests/04-report.test.ts |
| R26-a: the file is named report-2026-12.csv | R26-a | tests/04-report.test.ts |
| R26-b: the CSV has the four sections in the exact R26-b lines | R26-b | tests/04-report.test.ts |
| R26-c: an empty not-served list writes None | R26-c | tests/04-report.test.ts |
| R26-d: a name with a comma is quoted | R26-d | tests/04-report.test.ts |
| R26-e: the CNIC in the CSV is masked | R26-e | tests/04-report.test.ts |

## 7. Risks
- **Counting rations, not families.** A family must count once (R22). Count different CNICs, not list entries.
- **Matching the month wrongly.** Compare only the `YYYY-MM` part of the ration date; never compare full dates and never use a `2026-1` form that misses `2026-01`.
- **Using the family's area from the wrong place.** The area is the one saved on the family at registration (R23).
- **Listing review families.** Only `eligible` families may appear as not served (R25).
- **Losing registration order.** `notServed` must preserve the order of the families list, not sort CNICs.
- **A CNIC shown in full.** Both the table and the CSV must use the masked form (R26-e, AGENTS §8).
- **Broken CSV.** A comma or quote in a name must be quoted; a missing ending line break or a wrong unit breaks the exact R26-b test.
- **Families and report out of step.** `reportToCsv` needs the not-served families in the same order as the report; the page builds them with `getFamily` from `report.notServed`.
- **Old saved data.** Feature 1 and 2 data has no `rations`, so every month must report zeros and an empty served set rather than throwing.
- **Timezone in the month picker.** The default month comes from the local date, never from a UTC conversion that could show the wrong month near midnight.
- **The merge conflict.** `lib/ration-desk.ts` and `app/page.tsx` had merge conflict markers from the Feature 3 merge; the merge was resolved on `feature/02-stock`, keeping Features 2 and 3, before this feature was built.
