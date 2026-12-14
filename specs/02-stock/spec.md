# Spec: Stock at the desk

- Feature: 02 Stock
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk needs to know what is on the shelf before a family arrives. Volunteers add stock when it arrives, see the amount of each item, and get an early warning when an item is nearly finished, so the shelf never empties by surprise.

## 2. User stories
- As a volunteer, I want to add stock when a delivery arrives, so that the desk's numbers match the shelf.
- As a volunteer, I want a table of the five items with their amounts and units, so that I can see what we have at a glance.
- As a volunteer, I want a warning that names every item running low, so that I can reorder before the shelf is empty.
- As a volunteer, I want to see the Small and Large packages, so that I know what each family will take.
- As a supervisor, I want stock never to go below zero, so that the numbers stay true.

## 3. Rules
- R11: The desk keeps exactly five items, each with a fixed unit:
<<<<<<< HEAD
=======

>>>>>>> main
  | Item | Unit |
  |---|---|
  | Flour | kg |
  | Rice | kg |
  | Sugar | kg |
  | Oil | litres |
  | Daal | kg |

  Every item starts at 0 on a new desk. Any other item name is refused.
- R12: A volunteer adds stock for one item at a time. The quantity must be a whole number above 0, so 1 is allowed and 0, -5 and 2.5 are refused. There is no upper limit.
- R13: Each family gets one of two packages, chosen by family size:
<<<<<<< HEAD
=======

>>>>>>> main
  | Package | Family size | Flour | Rice | Sugar | Oil | Daal |
  |---|---|---|---|---|---|---|
  | Small | 1 to 4 members | 10 kg | 5 kg | 2 kg | 2 litres | 2 kg |
  | Large | 5 or more members | 20 kg | 10 kg | 4 kg | 4 litres | 4 kg |

- R14: An item is running low when its stock is at or below the Large package amount for that item:
<<<<<<< HEAD
=======

>>>>>>> main
  | Item | Low when stock is at or below |
  |---|---|
  | Flour | 20 kg |
  | Rice | 10 kg |
  | Sugar | 4 kg |
  | Oil | 4 litres |
  | Daal | 4 kg |

  When one or more items are low, the screen shows a warning that names every low item. When no item is low, no warning is shown.
- R15: Stock can never go below 0. A refused add changes nothing, so stock stays the same or grows, never shrinks.

## 4. Acceptance criteria
- R11-a: Given a new desk, when the volunteer opens the stock table, then it shows Flour 0 kg, Rice 0 kg, Sugar 0 kg, Oil 0 litres and Daal 0 kg.
- R11-b: Given the stock table is open, when the volunteer reads it, then every row shows its amount and its unit, kg for flour, rice, sugar and daal, litres for oil.
- R11-c: Given the item is "salt", when the volunteer tries to add 10, then it is refused with "Choose one of the five items" and every stock amount stays the same.
- R11-d: Given the volunteer is on the stock screen, then there is a form with a list of exactly the five items, a quantity box and an Add stock button, and every item that adds stock uses that same form.
- R12-a: Given Flour is 0 kg, when the volunteer adds 25 kg of flour, then Flour is 25 kg.
- R12-b: Given Rice is 10 kg, when the volunteer adds 15 kg of rice, then Rice is 25 kg (two deliveries add up).
- R12-c: Given Flour is 7 kg, when the volunteer adds 1 kg, then Flour is 8 kg (1 is the smallest allowed amount).
- R12-d: Given Flour is 7 kg, when the volunteer adds 0, then it is refused with "Quantity must be a whole number above 0" and Flour stays 7 kg.
- R12-e: Given Flour is 7 kg, when the volunteer adds -5, then it is refused with the same message and Flour stays 7 kg.
- R12-f: Given Flour is 7 kg, when the volunteer adds 2.5, then it is refused with the same message and Flour stays 7 kg.
- R12-g: Given Flour is 7 kg, when the volunteer adds 100000, then it is accepted and Flour is 100007 kg (there is no upper limit).
<<<<<<< HEAD
- R13-a: Given a family has 4 members, when the volunteer looks up its package, then it is Small: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
- R13-b: Given a family has 5 members, when the volunteer looks up its package, then it is Large: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R13-c: Given a family has 3 members, when the volunteer looks up its package, then it is Small (just below the switch at 5).
- R13-d: Given a family has 6 members, when the volunteer looks up its package, then it is Large (just above the switch at 5).
=======
- R13-a: Given a family has 4 members, when its package is chosen, then it is Small: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
- R13-b: Given a family has 5 members, when its package is chosen, then it is Large: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R13-c: Given a family has 3 members, when its package is chosen, then it is Small (just below the switch at 5).
- R13-d: Given a family has 6 members, when its package is chosen, then it is Large (just above the switch at 5).
>>>>>>> main
- R13-e: Given the volunteer looks at the package list on the screen, then both packages are shown with all five amounts and units.
- R14-a: Given Flour 20 kg, Rice 10 kg, Sugar 4 kg, Oil 4 litres and Daal 4 kg (every item exactly at its low level), when the screen shows the warning, then it names all five items.
- R14-b: Given Flour 21 kg and every other item above its low level, when the screen is shown, then Flour is not named in the warning (just above the low level).
- R14-c: Given Flour 19 kg, when the screen is shown, then Flour is named in the warning (just below the low level).
- R14-d: Given Flour 50 kg, Rice 40 kg, Sugar 3 kg, Oil 4 litres and Daal 9 kg, when the screen is shown, then only Sugar and Oil are named.
- R14-e: Given Flour 50 kg, Rice 40 kg, Sugar 9 kg, Oil 9 litres and Daal 9 kg, when the screen is shown, then no warning is shown.
- R14-f: Given Sugar 0 kg, when the screen is shown, then Sugar is named in the warning.
- R15-a: Given Flour is 0 kg, when the volunteer tries to add -5, then Flour stays 0 kg and never becomes negative.
- R15-b: Given Flour is 5 kg, when the volunteer adds 0, then Flour stays 5 kg and the other four items are unchanged.
- R15-c: Given Oil is 4 litres and is the only low item, when the volunteer adds 6 litres, then Oil is 10 litres, Oil is no longer named, and no other item changed.

## 5. Edge cases
- An empty quantity box is refused with the quantity message; it is not read as 0 and added.
- A quantity typed as text, like "abc", is refused with the quantity message.
- A quantity with spaces around it, like " 12 ", is read as 12 and accepted.
- Only one item changes per add; the other four keep their amounts.
- A refused add leaves every item exactly as it was, so nothing is half-added.
- Stock of one desk is separate from stock of another desk; adding in one never changes the other.
- The warning is part of the screen at all times, not only straight after an add; it is there when the page loads too.
- The units never change and are never converted; flour stays kg even when it reaches 1000.
- Low is checked per item, not on the total; five full items and one low item still show a warning.
- 0 is always low for all five items, because 0 is at or below every level.

## 6. Not included
- Giving ration and reducing stock (Feature 3).
- Editing or deleting stock amounts by hand.
- A history or log of deliveries.
- Prices, costs or buying stock.
- Changing the low levels per item; the levels in R14 are fixed.
- Sharing one stock between two desks or two browsers.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
<<<<<<< HEAD
| R14 says "running low" but gives no number. When is an item low? | At or below one Large package: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg. |
| Is an item that is exactly at the low level still low? | Yes. At or below counts as low. |
| Is there a maximum quantity for one delivery? | No upper limit. Any whole number above 0. |
| Are the units fixed as kg and litres? | Yes, as in the brief; oil is in litres and the other four in kg. |

## 8. Change log
- v1 (2026-12-14): first version; low levels fixed at one Large package, at or below.
=======
| R14 says "running low" but gives no number. When is an item low? | Not answered in the meeting. Proposed default: at or below one Large package — flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg. You confirmed this in this session. |
| Does stock exactly at the low level count as low? | Yes. At or below counts as low. Confirmed in this session. |
| Is there a maximum quantity for one delivery? | No upper limit. Any whole number above 0. |
| Are the units fixed as kg and litres? | Yes, as in the brief: oil in litres, the other four in kg. |

## 8. Change log
- v1 (2026-12-14): first version; low levels default to one Large package, at or below.
>>>>>>> main
