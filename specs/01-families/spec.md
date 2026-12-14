# Spec: Register a family

- Feature: 01 Families
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the ration desk need to record each family once, with details the desk can trust. This gives every later step (stock, distribution, report) a correct family list, and stops the same family collecting ration twice.

## 2. User stories
- As a volunteer, I want to register a family with its details, so that the desk knows who needs ration.
- As a volunteer, I want the desk to reject a second registration of the same CNIC, so that no family gets ration twice.
- As a supervisor, I want each family marked eligible, review or not eligible, so that I know which cases need my check.
- As a volunteer, I want the CNIC hidden on screen, so that no one can read a family's full CNIC.

## 3. Rules
- R1: A family cannot be saved without the name of its head. An empty name, or spaces only, is refused.
- R2: CNIC must be 5 digits, a dash, 7 digits, a dash and 1 digit, like 42101-1234567-1. Any other shape is refused, including a CNIC typed without dashes.
- R3: Phone must be exactly 11 digits and start with 03, like 03001234567. Any other shape is refused. Spaces and dashes are removed from the phone before checking.
- R4: Area must be one of the five desk areas: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. Any other area is refused.
- R5: Family members must be a whole number from 1 to 20. 0, 21 and 4.5 are refused.
- R6: Monthly income of the whole family must be a whole number of rupees, 0 or more. Rs 0 is allowed. Negative and decimal amounts are refused.
- R7: The same CNIC cannot be saved twice. The second attempt is refused and keeps the first record exactly as it was.
- R8: The desk decides status by income per person (income divided by members, compared as an exact value, not rounded):
  - up to and including Rs 8,000 per person: eligible
  - above Rs 8,000 and up to and including Rs 12,000 per person: review
  - above Rs 12,000 per person: not eligible
- R9: The full CNIC is never shown on screen. It is always shown as 42101-*******-1, including inside refusal messages.
- R10: If any rule is broken, nothing is saved and the volunteer sees one clear message saying what is wrong.

## 4. Acceptance criteria
- R1-a: Given the name is empty, when the volunteer registers with CNIC 42101-1234567-1, phone 03001234567, Orangi, 4 members and income 20000, then it is refused with "Please enter the head of the family's name".
- R1-b: Given the name is three spaces, when the volunteer registers with otherwise valid details, then it is refused and no family is saved.
- R2-a: Given CNIC 42101-1234567-1, when the volunteer registers, then the family is saved (exactly the allowed shape).
- R2-b: Given CNIC 42101-123456-1 (6 digits in the middle), when the volunteer registers, then it is refused with "CNIC must look like 42101-1234567-1".
- R2-c: Given CNIC 42101-1234567-12 (2 digits at the end), when the volunteer registers, then it is refused with the same message.
- R2-d: Given CNIC 4210112345671 (dashes missing), when the volunteer registers, then it is refused with the same message.
- R3-a: Given phone 03001234567 (11 digits, starts with 03), when the volunteer registers, then the family is saved.
- R3-b: Given phone 0300123456 (10 digits), when the volunteer registers, then it is refused with "Phone must be 11 digits and start with 03".
- R3-c: Given phone 030012345678 (12 digits), when the volunteer registers, then it is refused with the same message.
- R3-d: Given phone 02001234567 (starts with 02), when the volunteer registers, then it is refused with the same message.
- R3-e: Given phone 0300-1234567, when the volunteer registers, then the dashes are removed and the family is saved.
- R4-a: Given area Orangi, when the volunteer registers, then the family is saved.
- R4-b: Given area "Orangi Town", when the volunteer registers, then it is refused with "Area must be one of the five desk areas".
- R4-c: Given no area chosen, when the volunteer registers, then it is refused with the same message.
- R5-a: Given members 1 and income 8000, when the volunteer registers, then the family is saved (lowest allowed, exactly Rs 8,000 each).
- R5-b: Given members 20 and income 8000, when the volunteer registers, then the family is saved (highest allowed).
- R5-c: Given members 0, when the volunteer registers, then it is refused with "Family members must be between 1 and 20".
- R5-d: Given members 21, when the volunteer registers, then it is refused with the same message.
- R5-e: Given members 4.5, when the volunteer registers, then it is refused with the same message.
- R6-a: Given income 25000, when the volunteer registers, then the family is saved.
- R6-b: Given income 0, when the volunteer registers, then the family is saved and is eligible (Rs 0 per person).
- R6-c: Given income -500, when the volunteer registers, then it is refused with "Income must be a whole number of rupees".
- R6-d: Given income 25000.5, when the volunteer registers, then it is refused with the same message.
- R7-a: Given 42101-1234567-1 is already registered as "Bilal Ahmed" in Orangi, when the volunteer registers the same CNIC again as "Sana Bilal" in Lyari, then it is refused with "This family is already registered" and the desk still holds 1 family.
- R7-b: Given that refused second registration, when we look up 42101-*******-1, then the name is still "Bilal Ahmed" and the area is still Orangi.
- R8-a: Given 3 members and income 24000 (Rs 8,000 each), when the family is registered, then the status is eligible (exactly at the first limit).
- R8-b: Given 3 members and income 23997 (Rs 7,999 each), when the family is registered, then the status is eligible (just below the first limit).
- R8-c: Given 3 members and income 24001 (Rs 8,000.33 each), when the family is registered, then the status is review (just above the first limit).
- R8-d: Given 3 members and income 36000 (Rs 12,000 each), when the family is registered, then the status is review (exactly at the second limit).
- R8-e: Given 3 members and income 36001 (Rs 12,000.33 each), when the family is registered, then the status is not eligible (just above the second limit).
- R8-f: Given 1 member and income 13000 (Rs 13,000 each), when the family is registered, then the status is not eligible.
- R9-a: Given the family 42101-1234567-1 is saved, when the volunteer looks the family up or sees it refused as a duplicate, then the CNIC on screen is 42101-*******-1 and never the full number.
- R10-a: Given a valid name, CNIC and area but phone 0300123456, when the volunteer registers, then no family is saved (the desk holds 0) and one clear message is shown.
- R10-b: Given an invalid area and a duplicate CNIC at the same time, when the volunteer registers, then exactly one clear message is shown and nothing is saved or changed.

## 5. Edge cases
- Spaces at the start or end of the name, phone, CNIC or area are trimmed before checking.
- A phone with spaces or dashes inside, like 0300 1234567, is cleaned and then checked.
- A CNIC with dashes in the wrong place, like 42101-12345-671, or with a space inside, is refused, not repaired.
- A name in capitals or lower case is kept exactly as typed; the desk does not change it.
- Members 20 with income 0 is allowed: Rs 0 per person, so eligible.
- A very large income, like 9999999, is allowed and gives not eligible.
- Two people with the same name but different CNICs are two families; both are saved.
- When several details are wrong at once, the message reports the first one in this order: name, CNIC, phone, area, members, income, duplicate CNIC.
- A refused registration changes nothing: no family saved, no stock touched, no slip used.

## 6. Not included
- Editing or deleting a family.
- Approving a review case; there is no way yet for a supervisor to change review to eligible.
- Searching or listing families beyond looking one up by CNIC.
- Sharing families between devices or volunteers; the desk is one browser.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is income per person rounded? Example: Rs 24,001 for 3 people is Rs 8,000.33. | No rounding. Compare the exact value, so Rs 8,000.33 is review. |
| Can the monthly income be Rs 0? | Yes, Rs 0 is allowed and gives eligible. |
| Should the desk clean what the volunteer types? | Clean the phone by removing spaces and dashes. Do not repair a CNIC; it must be typed in 42101-1234567-1 shape. |
| Are the refusal messages in this spec the final words? | Yes. Tests check these exact messages. |
| How does a review family ever get ration, since editing and approval are out of scope? | Still open; asked at the client meeting. Feature 1 only marks the status. |

## 8. Change log
- v1 (2026-12-14): first version; client answers for rounding, zero income, input cleaning and message wording recorded.
