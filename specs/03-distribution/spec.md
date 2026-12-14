# Spec: Distribution day

- Feature: 03 Distribution
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day a volunteer gives each eligible family its monthly ration. The desk must refuse anyone who should not get it, never hand out more than the shelf holds, keep the stock true, and give every ration a slip number so the handover is recorded.

## 2. User stories
- As a volunteer, I want to give ration to an eligible family, so that it gets the package for its size.
- As a volunteer, I want a clear refusal for a family that is not eligible, not registered, or already served this month, so that no one gets ration twice.
- As a volunteer, I want the shelf checked before I hand over a package, so that stock never goes below zero.
- As a volunteer, I want a slip number for every ration, so that the handover can be recorded.
- As a supervisor, I want stock reduced by exactly the package given, so that the numbers stay true.

## 3. Rules
- R16: Only registered families with the status `eligible` get ration. A family with status `review` is refused with "This family must be checked by a supervisor". A family with status `not_eligible` is refused with "This family is not eligible for ration". A refusal changes nothing.
- R17: A CNIC that is not registered is refused with "No family found with that CNIC". Spaces around the CNIC are ignored when looking it up.
- R18: A family gets ration once per calendar month. The month is the `YYYY-MM` part of the date the ration is given. A second ration in the same month is refused with "This family already got ration this month" and changes nothing. The first day of the next month is allowed.
- R19: A family gets the package for its size:

  | Package | Family size | Flour | Rice | Sugar | Oil | Daal |
  |---|---|---|---|---|---|---|
  | Small | 1 to 4 members | 10 kg | 5 kg | 2 kg | 2 litres | 2 kg |
  | Large | 5 or more members | 20 kg | 10 kg | 4 kg | 4 litres | 4 kg |

  If any item on the shelf is less than the package needs, the ration is refused with "Not enough stock for this package" and nothing changes. Stock exactly equal to the package is enough.
- R20: A ration that succeeds reduces the stock by exactly the package amounts. A refused ration reduces nothing.
- R21: Every successful ration gets a slip number in the form `RD-YYYY-MM-0001`, using the month of the ration and a four-digit count that starts at 0001 for the first ration of that month on that desk. Each successful ration adds 1. A refused ration gets no slip number and does not use up a number.

## 4. Acceptance criteria
- R16-a: Given Bilal is registered and `eligible`, has 3 members, has had no ration this month, and the shelf is full, when the volunteer gives ration on 2026-12-14, then it is accepted and he gets the Small package.
- R16-b: Given a registered family has status `review` and the shelf is full, when the volunteer tries to give ration on 2026-12-14, then it is refused with "This family must be checked by a supervisor" and every stock amount stays the same.
- R16-c: Given a registered family has status `not_eligible` and the shelf is full, when the volunteer tries to give ration on 2026-12-14, then it is refused with "This family is not eligible for ration" and every stock amount stays the same.
- R17-a: Given CNIC 42101-9999999-9 is not registered and the shelf is full, when the volunteer tries to give ration on 2026-12-14, then it is refused with "No family found with that CNIC" and every stock amount stays the same.
- R17-b: Given CNIC 42101-9999999-9 is not registered, when the volunteer tries " 42101-9999999-9 " with spaces, then it is refused with the same message (spaces are ignored).
- R18-a: Given an eligible family got ration on 2026-12-05, when the volunteer tries again on 2026-12-20, then it is refused with "This family already got ration this month" and every stock amount stays the same.
- R18-b: Given an eligible family got ration on 2026-11-30, when the volunteer gives ration on 2026-12-01, then it is accepted (a new month).
- R18-c: Given an eligible family got ration on 2026-12-31, when the volunteer gives ration on 2027-01-01, then it is accepted (just after the month ends).
- R19-a: Given Fatima has 4 members and the shelf holds exactly flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg, when she gets ration, then it is accepted (exactly enough) and every item is 0.
- R19-b: Given Fatima has 4 members and the shelf holds flour 9 kg (one less than Small needs) with the other four items enough, when she gets ration, then it is refused with "Not enough stock for this package" and every stock amount stays the same.
- R19-c: Given Fatima has 4 members and the shelf holds flour 11 kg, rice 6 kg, sugar 3 kg, oil 3 litres, daal 3 kg (one above Small), when she gets ration, then it is accepted and the shelf becomes 1 kg, 1 kg, 1 kg, 1 litre, 1 kg.
- R19-d: Given Hamza has 5 members (the switch to Large) and the shelf holds exactly flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg, when he gets ration, then it is accepted as Large and every item is 0.
- R19-e: Given Hamza has 6 members and the shelf holds flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres but only 3 kg of daal, when he gets ration, then it is refused with "Not enough stock for this package" and every stock amount stays the same (one short item refuses the whole package).
- R20-a: Given the shelf holds flour 100 kg, rice 50 kg, sugar 20 kg, oil 20 litres, daal 20 kg, when Fatima (4 members) gets ration on 2026-12-14, then the shelf becomes flour 90 kg, rice 45 kg, sugar 18 kg, oil 18 litres, daal 18 kg.
- R20-b: Given the shelf holds flour 30 kg, rice 15 kg, sugar 6 kg, oil 6 litres, daal 6 kg, when Hamza (6 members) gets ration on 2026-12-14, then the shelf becomes flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
- R20-c: Given an eligible family already got ration on 2026-12-05 and the shelf is 90 kg, 45 kg, 18 kg, 18 litres, 18 kg, when the volunteer tries again on 2026-12-20, then it is refused and the shelf is still 90 kg, 45 kg, 18 kg, 18 litres, 18 kg.
- R21-a: Given no ration has been given this month, when Fatima gets her ration on 2026-12-14, then the slip number is "RD-2026-12-0001".
- R21-b: Given one ration already succeeded this month, when the next ration succeeds on 2026-12-14, then its slip number is "RD-2026-12-0002".
- R21-c: Given a ration was refused (unknown CNIC), when the first ration in that month succeeds, then its slip number is still "RD-2026-12-0001" (a refusal uses no number).
- R21-d: Given a ration succeeded on 2026-12-14, when the first ration of January succeeds on 2027-01-02, then its slip number is "RD-2027-01-0001" (the count starts again each month).

## 5. Edge cases
- Stock exactly equal to the package is enough; the item then reaches 0 and Feature 2 marks it as running low.
- One short item refuses the whole package; there is no partial ration.
- A refused ration never reduces stock, never uses a slip number, and never records the family as served.
- A family served on the last day of a month can get ration on the first day of the next month.
- A family served twice in the same month is refused the second time, even on a different day.
- Spaces around the CNIC are ignored, as in the family lookup.
- Each desk keeps its own slip count; two desks never share slip numbers or stock.
- A Large family needs the Large amounts even if one Small package is still on the shelf; one Large package is never split into two Small ones.
- The month comes from the date of the ration, not from the day the record is viewed.

## 6. Not included
- Approving a `review` family or changing a status.
- Voiding or correcting a slip after ration is given.
- Giving a second ration in the same month to the same family.
- Partial packages, extra items, or exchanging one item for another.
- Printing, SMS or WhatsApp.
- Editing or deleting families.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| R18 says "once a month". What counts as a month? | Not answered in the meeting. Confirmed in this session: the calendar month, the `YYYY-MM` part of the ration date. |
| What should a slip number look like? | Not answered in the meeting. Confirmed in this session: `RD-YYYY-MM-0001`, a four-digit count per desk that starts again at 0001 each month. |
| Should the exact refusal messages be fixed? | Yes. R16 review: "This family must be checked by a supervisor". R16 not eligible: "This family is not eligible for ration". R17: "No family found with that CNIC". R18: "This family already got ration this month". R19: "Not enough stock for this package". |
| Is stock exactly equal to the package enough? | Yes. Only "less than the package" refuses; the item may reach 0. |
| Does a refused ration use a slip number? | No. Numbers are used only by successful rations. |

## 8. Change log
- v1 (2026-12-14): first version; calendar month, `RD-YYYY-MM-0001` slips, fixed refusal messages.
