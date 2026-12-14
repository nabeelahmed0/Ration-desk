# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R22): Write tests for families served, at 0, 1 and 2, and across the month boundary | Files: tests/04-report.test.ts | Done when: the 4 new R22 tests run and fail
- [ ] 2 (R23): Write tests for two areas with families, one area at 2, and a month with every area at 0 | Files: tests/04-report.test.ts | Done when: the 3 new R23 tests run and fail
- [ ] 3 (R24): Write tests for Small plus Large amounts, a month at 0, the previous month left out, and the last day of the month | Files: tests/04-report.test.ts | Done when: the 4 new R24 tests run and fail
- [ ] 4 (R25): Write tests for registration order, review and not-eligible families, a served family, last month only, and an empty list | Files: tests/04-report.test.ts | Done when: the 5 new R25 tests run and fail
- [ ] 5 (R26): Write tests for the file name, the exact four sections, None, a comma in a name, and the masked CNIC | Files: tests/04-report.test.ts | Done when: the 5 new R26 tests run and fail
- [ ] 6 (R22, R23): Build getMonthlyReport: keep the rations of that month, count different families, and count them by area with all five areas | Files: lib/ration-desk.ts | Done when: R22-a to R22-d and R23-a to R23-c pass
- [ ] 7 (R24): Add the stock used for all five items with the right units | Files: lib/ration-desk.ts | Done when: R24-a to R24-d pass
- [ ] 8 (R25): Build the not-served list: eligible families with no ration that month, in registration order | Files: lib/ration-desk.ts | Done when: R25-a to R25-e pass
- [ ] 9 (R26): Build reportToCsv with the four sections, quoting, None and masked CNICs | Files: lib/ration-desk.ts | Done when: R26-a to R26-e pass and no Feature 1, 2 or 3 test turned red
- [ ] 10 (R22, R23, R24, R25, R26): Build the monthly report screen: month box, summary, three tables and the Download CSV button | Files: app/page.tsx, app/globals.css | Done when: choosing 2026-12 shows the right numbers, the not-served table shows names and masked CNICs, and the button downloads report-2026-12.csv
- [ ] 11 (R22, R23, R24, R25, R26): Check the report in the browser | Files: none, browser only | Done when: an empty month, a month with rations and a month with missing families each show the right tables, and the downloaded file has the four sections
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every task above is ticked

Notes for whoever builds it:
- Tasks 1 to 5 all touch tests/04-report.test.ts; add to it, never rewrite a test that already passes.
- Tasks 6 to 9 change lib/ration-desk.ts; keep the names, inputs and outputs listed in the plan.
- The report stores no new data: it is worked out from the saved families and rations every time.
- Only the `YYYY-MM` part of a ration date decides its month; a 30 November ration never counts in December.
- `notServed` holds CNICs in registration order; the page turns each one into a name and area with `getFamily`.
- Never show a full CNIC, on screen or in the CSV.
- Before task 5, the unresolved Feature 3 merge in `lib/ration-desk.ts` and `app/page.tsx` must be fixed, or every test run is red for the wrong reason.
