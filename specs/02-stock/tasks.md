# Tasks: Stock at the desk

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11, R12): Write tests for the five items and for adding stock | Files: tests/02-stock.test.ts | Done when: the 9 new R11/R12 tests run and fail
- [x] 2 (R14): Write tests for the low levels, exactly at and either side | Files: tests/02-stock.test.ts | Done when: the 6 new R14 tests run and fail
- [x] 3 (R15): Write tests for stock never going below 0 | Files: tests/02-stock.test.ts | Done when: the 3 new R15 tests run and fail
- [x] 4 (R11, R12): Build the five items, the empty shelf and addStock with its two checks | Files: lib/ration-desk.ts | Done when: R11-a, R11-c and R12-a to R12-g pass
- [x] 5 (R14): Build the low levels and getLowStockItems | Files: lib/ration-desk.ts | Done when: R14-a to R14-f pass
- [x] 6 (R15): Build getStock and save the stock, so a refused add changes nothing and a reload keeps the shelf | Files: lib/ration-desk.ts | Done when: R15-a to R15-c pass and no Feature 1 test turned red
- [x] 6b (R13): Add getPackage(members) so a family size picks Small or Large | Files: lib/ration-desk.ts | Done when: R13-a to R13-d pass
- [x] 7 (R11): Build the stock table with amount and unit for all five items | Files: app/page.tsx, app/globals.css | Done when: the table shows five rows, 0 kg or 0 litres on a new desk, and a low row is tinted
- [x] 8 (R14): Build the warning that names every low item, and hides when nothing is low | Files: app/page.tsx | Done when: with all items at 0 the warning names all five, and with every item full it disappears
- [x] 9 (R11, R12): Build the add stock form with the five-item list, quantity and Add stock button | Files: app/page.tsx | Done when: adding 25 flour shows 25 kg, and 0, -5 and 2.5 each show a message and change nothing
- [x] 10 (R13): Build the package tables for Small and Large | Files: app/page.tsx | Done when: both rows show all five amounts with kg or litres
- [x] 11 (R11, R12, R14, R15): Check the stock screen by hand | Files: none, browser only | Done when: the table, the warning and the form match the spec, and stock survives F5
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every task above is ticked

Notes for whoever builds it:
- Tasks 1 to 3 all touch tests/02-stock.test.ts; add to it, never rewrite a passing test.
- Task 11 covers R11-d, the one screen criterion (the form's quantity box and Add stock button); every other criterion is tested by vitest.
- [x] 1 (R11, R12): Write tests for the five items, the units and adding stock | Files: tests/02-stock.test.ts | Done when: the 10 new R11/R12 tests run and fail
- [x] 2 (R13): Write tests for the Small and Large packages, at and either side of 5 members | Files: tests/02-stock.test.ts | Done when: the 5 new R13 tests run and fail
- [x] 3 (R14): Write tests for the low levels, exactly at and either side | Files: tests/02-stock.test.ts | Done when: the 6 new R14 tests run and fail
- [x] 4 (R15): Write tests for stock never going below 0 and for a refused add changing nothing | Files: tests/02-stock.test.ts | Done when: the 3 new R15 tests run and fail
- [x] 5 (R11): Build the five items, UNITS, the empty shelf and getStock | Files: lib/ration-desk.ts | Done when: R11-a and R11-b pass
- [x] 6 (R12): Build addStock with the item check and the whole-number check | Files: lib/ration-desk.ts | Done when: R11-c and R12-a to R12-g pass
- [x] 7 (R13): Build PACKAGES and getPackage, so a family size picks Small or Large | Files: lib/ration-desk.ts | Done when: R13-a to R13-e pass
- [x] 8 (R14): Build the fixed low levels and getLowStockItems | Files: lib/ration-desk.ts | Done when: R14-a to R14-f pass
- [x] 9 (R15): Save the stock in getData and load it in createRationDesk, so a refused add changes nothing and a reload keeps the shelf | Files: lib/ration-desk.ts | Done when: R15-a to R15-c pass and no Feature 1 test turned red
- [x] 10 (R11, R12): Build the stock table with amount and unit, and the add stock form | Files: app/page.tsx, app/globals.css | Done when: five rows show 0 kg or 0 litres, a low row is tinted, adding 25 flour shows 25 kg, and 0, -5 and 2.5 each show a message and change nothing
- [x] 11 (R13): Build the package tables for Small and Large | Files: app/page.tsx | Done when: both rows show all five amounts with kg or litres
- [x] 12 (R14): Build the warning that names every low item, and hides when nothing is low | Files: app/page.tsx | Done when: with all items at 0 the warning names all five, and with every item above its level it disappears
- [x] 13 (R11, R12, R14, R15): Check the stock screen in the browser | Files: none, browser only | Done when: the table, the warning and the form match the spec, and stock survives F5
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every task above is ticked

Notes for whoever builds it:
- Tasks 1 to 4 all touch tests/02-stock.test.ts; add to it, never rewrite a test that already passes.
- Tasks 5 to 9 change lib/ration-desk.ts; keep the names, inputs and outputs listed in the plan.
- Task 10 covers R11-d, the one screen criterion (the form's quantity box and Add stock button); every other criterion is tested by vitest.
=======
- [x] 1 (R11, R12): Write tests for the five items, the units and adding stock | Files: tests/02-stock.test.ts | Done when: the 10 new R11/R12 tests run and fail
- [x] 2 (R13): Write tests for the Small and Large packages, at and either side of 5 members | Files: tests/02-stock.test.ts | Done when: the 5 new R13 tests run and fail
- [x] 3 (R14): Write tests for the low levels, exactly at and either side | Files: tests/02-stock.test.ts | Done when: the 6 new R14 tests run and fail
- [x] 4 (R15): Write tests for stock never going below 0 and for a refused add changing nothing | Files: tests/02-stock.test.ts | Done when: the 3 new R15 tests run and fail
- [x] 5 (R11): Build the five items, UNITS, the empty shelf and getStock | Files: lib/ration-desk.ts | Done when: R11-a and R11-b pass
- [x] 6 (R12): Build addStock with the item check and the whole-number check | Files: lib/ration-desk.ts | Done when: R11-c and R12-a to R12-g pass
- [x] 7 (R13): Build PACKAGES and getPackage, so a family size picks Small or Large | Files: lib/ration-desk.ts | Done when: R13-a to R13-e pass
- [x] 8 (R14): Build the fixed low levels and getLowStockItems | Files: lib/ration-desk.ts | Done when: R14-a to R14-f pass
- [x] 9 (R15): Save the stock in getData and load it in createRationDesk, so a refused add changes nothing and a reload keeps the shelf | Files: lib/ration-desk.ts | Done when: R15-a to R15-c pass and no Feature 1 test turned red
- [x] 10 (R11, R12): Build the stock table with amount and unit, and the add stock form | Files: app/page.tsx, app/globals.css | Done when: five rows show 0 kg or 0 litres, a low row is tinted, adding 25 flour shows 25 kg, and 0, -5 and 2.5 each show a message and change nothing
- [x] 11 (R13): Build the package tables for Small and Large | Files: app/page.tsx | Done when: both rows show all five amounts with kg or litres
- [x] 12 (R14): Build the warning that names every low item, and hides when nothing is low | Files: app/page.tsx | Done when: with all items at 0 the warning names all five, and with every item above its level it disappears
- [x] 13 (R11, R12, R14, R15): Check the stock screen in the browser | Files: none, browser only | Done when: the table, the warning and the form match the spec, and stock survives F5
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every task above is ticked

Notes for whoever builds it:
- Tasks 1 to 4 all touch tests/02-stock.test.ts; add to it, never rewrite a test that already passes.
- Tasks 5 to 9 change lib/ration-desk.ts; keep the names, inputs and outputs listed in the plan.
- Task 10 covers R11-d, the one screen criterion (the form's quantity box and Add stock button); every other criterion is tested by vitest.
- Low level and Large package are the same table; do not write the numbers twice.
