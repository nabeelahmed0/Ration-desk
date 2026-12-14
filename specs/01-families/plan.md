# Plan: Register a family

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep every rule inside `lib/ration-desk.ts` as pure functions that return a result and never touch the screen. `createRationDesk(saved)` holds the family list and returns the desk; the page saves `getData()` in the browser and gives it back on the next visit. Build the checks in the spec's order (name, CNIC, phone, area, members, income, duplicate) in small helpers, then compute the status by income per person compared exactly. Write tests for all criteria first, then build one group at a time.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | the family rules: checks, status, masking, saved data |
| tests/01-families.test.ts | new | one test for every criterion, R1-a to R10-b |
| app/page.tsx | changed | register form, message area, lookup by CNIC |
| app/globals.css | changed | small styles for the form, the message and the status |

## 3. Data
```ts
{
  families: [
    {
      name: "Bilal Ahmed",
      cnic: "42101-1234567-1",   // full CNIC is kept here, masked on screen only
      phone: "03001234567",
      area: "Orangi",
      members: 3,
      income: 24000,
      status: "eligible"
    }
  ]
}
```
Each desk keeps its own `families` array (AGENTS 5 and 10). Stock and slips are added by later features; feature 1 does not create them.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| createRationDesk(saved?) | saved data or nothing | a desk with its own family list | R7 |
| registerFamily(input) | name, CNIC, phone, area, members, income | { ok: true, status } or { ok: false, error } | R1–R8, R10 |
| getFamily(cnic) | CNIC text | the saved family, or undefined | R7 |
| maskCnic(cnic) | CNIC text | 42101-\*\*\*\*\*\*\*-1 | R9 |
| getData() | none | all saved data, for the page to store | R7 |

Internal helpers (not part of the contract, names are free): trim text, clean phone, check CNIC, check phone, check area, check members, check income, compute status.

## 5. Screens
One page with two blocks:
- **Register a family:** name, CNIC, phone, area (a list of the five areas), members, income, and a Save button. After saving, the page shows the masked CNIC and the status in plain words: eligible, review, or not eligible. A refusal shows one clear message under the form and keeps what the volunteer typed.
- **Look up a family:** CNIC box and a Find button, showing name, area, status and the masked CNIC only.

No edit, delete or approve buttons (see the spec's "Not included").

## 6. Test plan
All tests go in `tests/01-families.test.ts`. Every criterion has its own test, named with its ID.

| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: an empty name is refused with the name message | R1-a | tests/01-families.test.ts |
| R1-b: a name of three spaces is refused and saves nothing | R1-b | tests/01-families.test.ts |
| R2-a: CNIC 42101-1234567-1 is accepted | R2-a | tests/01-families.test.ts |
| R2-b: CNIC with 6 digits in the middle is refused | R2-b | tests/01-families.test.ts |
| R2-c: CNIC with 2 digits at the end is refused | R2-c | tests/01-families.test.ts |
| R2-d: CNIC without dashes is refused, not repaired | R2-d | tests/01-families.test.ts |
| R3-a: phone 03001234567 is accepted | R3-a | tests/01-families.test.ts |
| R3-b: a 10 digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c: a 12 digit phone is refused | R3-c | tests/01-families.test.ts |
| R3-d: phone starting with 02 is refused | R3-d | tests/01-families.test.ts |
| R3-e: phone with dashes is cleaned and accepted | R3-e | tests/01-families.test.ts |
| R4-a: area Orangi is accepted | R4-a | tests/01-families.test.ts |
| R4-b: area "Orangi Town" is refused | R4-b | tests/01-families.test.ts |
| R4-c: a missing area is refused | R4-c | tests/01-families.test.ts |
| R5-a: 1 member is accepted | R5-a | tests/01-families.test.ts |
| R5-b: 20 members are accepted | R5-b | tests/01-families.test.ts |
| R5-c: 0 members are refused | R5-c | tests/01-families.test.ts |
| R5-d: 21 members are refused | R5-d | tests/01-families.test.ts |
| R5-e: 4.5 members are refused | R5-e | tests/01-families.test.ts |
| R6-a: income 25000 is accepted | R6-a | tests/01-families.test.ts |
| R6-b: income 0 is accepted and eligible | R6-b | tests/01-families.test.ts |
| R6-c: income -500 is refused | R6-c | tests/01-families.test.ts |
| R6-d: income 25000.5 is refused | R6-d | tests/01-families.test.ts |
| R7-a: a duplicate CNIC is refused and the count stays 1 | R7-a | tests/01-families.test.ts |
| R7-b: a refused duplicate leaves the first record unchanged | R7-b | tests/01-families.test.ts |
| R8-a: Rs 8,000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b: Rs 7,999 per person is eligible | R8-b | tests/01-families.test.ts |
| R8-c: Rs 8,000.33 per person is review | R8-c | tests/01-families.test.ts |
| R8-d: Rs 12,000 per person is review | R8-d | tests/01-families.test.ts |
| R8-e: Rs 12,000.33 per person is not eligible | R8-e | tests/01-families.test.ts |
| R8-f: Rs 13,000 per person is not eligible | R8-f | tests/01-families.test.ts |
| R9-a: the CNIC is masked in lookup and in messages | R9-a | tests/01-families.test.ts |
| R10-a: a bad phone saves no family | R10-a | tests/01-families.test.ts |
| R10-b: two faults give one message and change nothing | R10-b | tests/01-families.test.ts |

## 7. Risks
- **Full CNIC leaking onto the screen.** The data keeps the full CNIC, so one missed render shows it. Use `maskCnic` in every place that shows a CNIC, and test R9-a for both lookup and the refusal message.
- **Rounding at the status limits.** Skills differ per family, so the value is a fraction. Compare the exact value (`income / members`) and keep the three boundary tests R8-b, R8-c, R8-d as guard rails.
- **Message order.** R10-b needs one message only, in the spec's order. If two checks run and both push an error, the test fails; collect the first fault and stop.
- **Cleaning versus repairing.** Clean the phone, never the CNIC. R2-d and R3-e are easy to mix up because both look like "tidy the input".
- **Saved data.** Empty, damaged or missing browser data must start an empty desk, not crash, and families must still be there after a refresh.
- **Next.js version.** This project's Next.js differs from older versions; read `node_modules/next/dist/docs/` before task 11 (AGENTS.md, nextjs-agent-rules).
