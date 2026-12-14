# Tasks: Register a family

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1, R2): Write tests for the name and the CNIC | Files: tests/01-families.test.ts | Done when: the 6 new R1/R2 tests run and fail
- [x] 2 (R3, R4): Write tests for the phone and the area | Files: tests/01-families.test.ts | Done when: the 8 new R3/R4 tests run and fail
- [x] 3 (R5, R6): Write tests for members and income | Files: tests/01-families.test.ts | Done when: the 9 new R5/R6 tests run and fail
- [x] 4 (R7, R8): Write tests for the duplicate CNIC and the three statuses | Files: tests/01-families.test.ts | Done when: the 8 new R7/R8 tests run and fail
- [x] 5 (R9, R10): Write tests for the masked CNIC and for saving nothing | Files: tests/01-families.test.ts | Done when: R9-a, R10-a and R10-b run and fail
- [x] 6 (R1, R2, R3, R4, R10): Build the desk, the family list and the first checks in the spec's order | Files: lib/ration-desk.ts | Done when: R1-a to R4-c and R10-a pass, and no other test turned red
- [ ] 7 (R5, R6): Build the members and income checks | Files: lib/ration-desk.ts | Done when: R5-a to R6-d pass
- [ ] 8 (R7): Build the duplicate CNIC check and keep each family in the desk's own data | Files: lib/ration-desk.ts | Done when: R7-a and R7-b pass, and a second desk made from getData() still holds the family
- [ ] 9 (R8): Build the status by income per person, compared without rounding | Files: lib/ration-desk.ts | Done when: R8-a to R8-f pass
- [ ] 10 (R9): Build maskCnic and use it in getFamily results on screen | Files: lib/ration-desk.ts | Done when: R9-a passes and no test shows a full CNIC
- [ ] 11 (R9, R10): Build the register form and save the desk in the browser | Files: app/page.tsx, app/globals.css | Done when: a family can be saved by hand, the refusal message shows and nothing is saved on a bad entry
- [ ] 12 (R9): Build the lookup by CNIC with the masked CNIC and the status | Files: app/page.tsx | Done when: looking up 42101-1234567-1 shows 42101-*******-1 and the status
- [ ] 13 (R7, R10): Check by hand that data stays after a refresh and that a duplicate is refused | Files: none, browser only | Done when: families are still listed after F5 and the second entry of the same CNIC is refused
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every task above is ticked

Notes for whoever builds it:
- Task order is the order of the spec's checks: name, CNIC, phone, area, members, income, duplicate.
- Tasks 1 to 5 all touch the same test file; add to it, never rewrite a passing test.
- Do not add edit, delete or approve buttons; they are "Not included" in the spec.
