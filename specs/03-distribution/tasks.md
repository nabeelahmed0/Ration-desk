# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16): Write tests for eligible, review and not-eligible families | Files: tests/03-distribution.test.ts | Done when: the 3 new R16 tests run and fail
- [x] 2 (R17): Write tests for an unregistered CNIC, with and without spaces | Files: tests/03-distribution.test.ts | Done when: the 2 new R17 tests run and fail
- [x] 3 (R18): Write tests for once a month and the month boundary | Files: tests/03-distribution.test.ts | Done when: the 3 new R18 tests run and fail
- [x] 4 (R19): Write tests for the package against the shelf, exactly at, one below and one above | Files: tests/03-distribution.test.ts | Done when: the 5 new R19 tests run and fail
- [x] 5 (R20): Write tests for the stock taken and for a refusal changing nothing | Files: tests/03-distribution.test.ts | Done when: the 3 new R20 tests run and fail
- [x] 6 (R21): Write tests for slip numbers, the monthly reset and refusals | Files: tests/03-distribution.test.ts | Done when: the 4 new R21 tests run and fail
- [x] 7 (R16, R17, R19, R20): Build distribute: find the family, check the status, choose the package, check the whole shelf, then take the amounts | Files: lib/ration-desk.ts | Done when: R16-a to R16-c, R17-a to R17-b, R19-a to R19-e and R20-a to R20-c pass
- [x] 8 (R18): Record each successful ration and refuse a second one in the same calendar month | Files: lib/ration-desk.ts | Done when: R18-a to R18-c pass
- [x] 9 (R21): Build the RD-YYYY-MM-0001 slip and save and load the ration list | Files: lib/ration-desk.ts | Done when: R21-a to R21-d pass and no Feature 1 or Feature 2 test turned red
- [x] 10 (R16, R17, R18, R19, R20, R21): Build the give-ration form with CNIC, date and button, and show the slip and package or the refusal | Files: app/page.tsx, app/globals.css | Done when: an eligible family sees its slip and package, a refusal shows the message, and the stock table drops by the package
- [x] 11 (R16, R17, R18, R19, R20, R21): Check distribution in the browser | Files: none, browser only | Done when: eligible, review, not eligible, unknown, already served and short stock each behave as the spec says, and a reload keeps the ration
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every task above is ticked

Notes for whoever builds it:
- Tasks 1 to 6 all touch tests/03-distribution.test.ts; add to it, never rewrite a test that already passes.
- Tasks 7 to 9 change lib/ration-desk.ts; keep the names, inputs and outputs listed in the plan.
- The check order is fixed: R17, then R16, then R18, then R19, so a single fault gives the right message.
- The month is `YYYY-MM` from the date; the slip count is per desk and starts again each month.
