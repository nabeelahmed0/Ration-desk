# Spec: Monthly report

- Feature: 04 Report
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of each month the supervisor needs to see how many families got ration, where they came from, how much food was used, and who is still waiting. The desk must show this for any chosen month and let the supervisor download it as a CSV file to keep or share.

## 2. User stories
- As a supervisor, I want to choose a month and see how many families got ration, so that I can report the month's work.
- As a supervisor, I want the count for every area, even zero, so that no area is forgotten.
- As a supervisor, I want to know how much of each item was used, so that I can plan the next month's stock.
- As a supervisor, I want the list of eligible families who did not get ration, so that I can follow them up.
- As a supervisor, I want to download the report as a CSV file, so that I can keep a record and share it.

## 3. Rules
- R22: The report is made for one month, written `YYYY-MM`. "Families served" is the number of different families that got ration with a ration date in that month. A family counts once, however many times it appears. Rations from other months are not counted.
- R23: The report shows how many families were served in each of the five desk areas, always all five in the fixed order Naya Nazimabad, Orangi, Korangi, Lyari and Malir. An area with nobody served shows 0. A family counts in the area it was registered with.
- R24: The report shows how much of each of the five items was used in that month, always all five in the fixed order flour, rice, sugar, oil and daal. The amount is the sum of the package amounts of the rations in that month, in the item's own unit (kg, or litres for oil). A month with no rations shows 0 for every item.
- R25: The report lists the eligible families that did not get ration in that month. "Eligible" means status `eligible`; `review` and `not_eligible` families are never listed. A family counts as served only if it has a ration whose date is in that month; a ration in another month does not count. The list is in the order the families were registered. The screen shows each family's name, masked CNIC and area.
- R26: The supervisor can download the report for the chosen month as one CSV file named `report-YYYY-MM.csv`. The file holds four sections, each starting with its title on its own line, in this order:
  1. `Summary`, then `Month,YYYY-MM`, then `Families served,N`.
  2. `Families by area`, then five rows `Area,count` in the area order of R23.
  3. `Stock used`, then five rows `Item,amount,unit` in the item order of R24, with the item name starting with a capital letter.
  4. `Families not served`, then one row `Name,masked CNIC,area` per family in the order of R25, or the single line `None` when the list is empty.

  Values are separated by commas with no spaces around them, one line per row, and the file ends with a line break. A value that contains a comma or a double quote is wrapped in double quotes, and a double quote inside it is written twice. A CNIC is always masked (`42101-*******-1`), never shown in full.

## 4. Acceptance criteria
- R22-a: Given Bilal got ration on 2026-12-05 and Hamza got ration on 2026-12-14, and no other family got ration in December 2026, when the report for 2026-12 is made, then families served is 2.
- R22-b: Given no family got ration in January 2027, when the report for 2027-01 is made, then families served is 0.
- R22-c: Given only Hamza got ration on 2026-11-20, when the report for 2026-11 is made, then families served is 1.
- R22-d: Given Hamza got ration on 2026-11-30 and Bilal got ration on 2026-12-01, when the report for 2026-12 is made, then families served is 1 (the November ration is not counted).
- R23-a: Given Bilal (Orangi) got ration on 2026-12-05 and Hamza (Malir) got ration on 2026-12-14, when the report for 2026-12 is made, then the area counts are Naya Nazimabad 0, Orangi 1, Korangi 0, Lyari 0, Malir 1.
- R23-b: Given Bilal and Zainab (both Orangi) got ration in December 2026, when the report for 2026-12 is made, then Orangi is 2.
- R23-c: Given no family got ration in January 2027, when the report for 2027-01 is made, then every area is 0 and all five areas are still shown.
- R24-a: Given Bilal (3 members, Small) and Hamza (6 members, Large) got ration in December 2026, when the report for 2026-12 is made, then stock used is flour 30 kg, rice 15 kg, sugar 6 kg, oil 6 litres and daal 6 kg.
- R24-b: Given no family got ration in January 2027, when the report for 2027-01 is made, then stock used is 0 for all five items.
- R24-c: Given Hamza (Large) got ration on 2026-11-20 and Bilal (Small) got ration on 2026-12-05, when the report for 2026-12 is made, then stock used is flour 10 kg (Hamza's 20 kg from November is not counted).
- R24-d: Given Zainab (2 members, Small) got ration on 2026-12-31, when the report for 2026-12 is made, then flour used is 10 kg (the last day of the month is inside the month).
- R25-a: Given Zainab and Yusuf are eligible and got no ration in December 2026, when the report for 2026-12 is made, then the not-served list is Zainab's CNIC 42102-5555555-5 and then Yusuf's CNIC 42102-6666666-6, in that order.
- R25-b: Given Ayesha is `review` and Sana is `not_eligible`, when the report for 2026-12 is made, then neither Ayesha's CNIC 42101-2222222-2 nor Sana's CNIC 42101-3333333-3 is in the not-served list.
- R25-c: Given Bilal is eligible and got ration on 2026-12-05, when the report for 2026-12 is made, then his CNIC 42101-1234567-1 is not in the not-served list.
- R25-d: Given Zainab is eligible and her only ration was on 2026-11-30, when the report for 2026-12 is made, then her CNIC 42102-5555555-5 is in the not-served list (a November ration does not count for December).
- R25-e: Given every eligible family got ration in December 2026, when the report for 2026-12 is made, then the not-served list is empty.
- R26-a: Given Bilal got ration on 2026-12-05, when the supervisor downloads the 2026-12 report, then the file is named `report-2026-12.csv`.
- R26-b: Given the December 2026 report where only Bilal (Small, Orangi) was served and Zainab (Korangi) and Yusuf (Naya Nazimabad) were not, when the CSV is made, then its lines are exactly:
  ```
  Summary
  Month,2026-12
  Families served,1
  Families by area
  Naya Nazimabad,0
  Orangi,1
  Korangi,0
  Lyari,0
  Malir,0
  Stock used
  Flour,10,kg
  Rice,5,kg
  Sugar,2,kg
  Oil,2,litres
  Daal,2,kg
  Families not served
  Zainab Bibi,42102-*******-5,Korangi
  Yusuf Khan,42102-*******-6,Naya Nazimabad
  ```
- R26-c: Given every eligible family got ration in December 2026, when the CSV is made, then the `Families not served` section contains only the line `None`.
- R26-d: Given a family named `Khan, Zainab` is in the not-served list, when the CSV is made, then that row starts with `"Khan, Zainab",` (the comma inside the name does not split the row).
- R26-e: Given Zainab's full CNIC is 42102-5555555-5, when the CSV is made, then the row shows `42102-*******-5` and never the full number.

## 5. Edge cases
- A ration on the first day and a ration on the last day of a month both count.
- A ration on the day before the month starts, or the day after it ends, is not counted.
- Only successful rations are in the data, so refused attempts never appear in any count.
- A month with no rations still shows all five areas and all five items, every value 0, and every eligible family in the not-served list.
- A family with status `review` is not on the not-served list, because it cannot be given ration yet.
- Family status is fixed when the family is registered, so "currently eligible" is the same as "eligible at the time".
- A family has no registration date, so the desk cannot tell when it joined; an eligible family registered after the reported month still appears as not served.
- The report month must be written `YYYY-MM`; the month picker never produces another form.
- The not-served list follows registration order, so two reports of the same month list the same families in the same order.
- A name containing a comma or a double quote is quoted in the CSV so the columns stay correct.
- The CNIC in the CSV and on the screen is always masked, as every other screen does.
- Two desks never share rations, so a report only covers the desk it is made on.

## 6. Not included
- Choosing a date range, a whole year, or comparing two months.
- Saving the report in the app, or emailing, printing or sharing it directly.
- Charts or graphs.
- Per-family ration history.
- Changing a family's status, or editing families.
- Including refused attempts in any count.
- Counting a family in an area it moved to; the area is the registered area.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| The meeting answers were not supplied (the brief has only the rule lines). Were the R22–R26 details decided by the client? | No meeting answers were pasted in. The choices below were confirmed in this session and must be re-checked with the client. |
| What should the downloaded CSV look like? | One file with four labelled sections (Summary, Families by area, Stock used, Families not served), as written in R26. |
| What should the not-served list show for each family? | Name, masked CNIC and area. The full CNIC is never shown (AGENTS §8). |
| Which families count as eligible but not served? | Every currently eligible family with no ration in that month. Families have no registration date, so a family registered later also appears. |
| Where is the CSV text built? | By a pure function in the desk's rules, so it can be tested, not by the screen. |

## 8. Change log
- v1 (2026-12-14): first version; four-section CSV, masked CNICs, registration-order not-served list, pure CSV function.
- v2 (2026-12-14): R26-b's example now shows Yusuf's CNIC masked, as R26 and R9 require.
