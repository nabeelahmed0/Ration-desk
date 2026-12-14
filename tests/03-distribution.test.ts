import { describe, expect, it } from "vitest";
import { PACKAGES, createRationDesk } from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

// Every test is named with the acceptance criterion it checks
// (specs/03-distribution/spec.md), so a failing test points straight at the rule.
// All R16 to R21 criteria are desk rules, so each one has a test here.

const MESSAGES = {
  supervisor: "This family must be checked by a supervisor",
  notEligible: "This family is not eligible for ration",
  unknown: "No family found with that CNIC",
  already: "This family already got ration this month",
  short: "Not enough stock for this package",
};

const FULL = { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 };

function deskWithStock(adds: Partial<Record<Item, number>> = {}): RationDesk {
  const desk = createRationDesk();
  for (const [item, quantity] of Object.entries(adds)) {
    const result = desk.addStock(item, quantity as number);
    expect(result.ok).toBe(true);
  }
  return desk;
}

function register(desk: RationDesk, cnic: string, members: number, income: number): void {
  const result = desk.registerFamily({
    name: "Bilal Ahmed",
    cnic,
    phone: "03001234567",
    area: "Orangi",
    members,
    income,
  });
  expect(result.ok).toBe(true);
}

/** R8: 8000 rupees per person or less is eligible, 10000 is review, 20000 is not eligible. */
const eligible = (desk: RationDesk, cnic: string, members: number) =>
  register(desk, cnic, members, members * 8000);
const review = (desk: RationDesk, cnic: string, members: number) =>
  register(desk, cnic, members, members * 10000);
const notEligible = (desk: RationDesk, cnic: string, members: number) =>
  register(desk, cnic, members, members * 20000);

const BILAL = "42101-1234567-1";
const FATIMA = "42101-7654321-9";
const HAMZA = "42201-1111111-1";
const UNKNOWN = "42101-9999999-9";

describe("R16: only eligible families get ration", () => {
  it("R16-a: an eligible family gets ration and the Small package", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, BILAL, 3);
    const result = desk.distribute(BILAL, "2026-12-14");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.package).toEqual(PACKAGES.small);
  });

  it("R16-b: a review family is refused and nothing changes", () => {
    const desk = deskWithStock(FULL);
    review(desk, BILAL, 3);
    const before = desk.getStock();
    const result = desk.distribute(BILAL, "2026-12-14");
    expect(result).toEqual({ ok: false, error: MESSAGES.supervisor });
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-c: a not-eligible family is refused and nothing changes", () => {
    const desk = deskWithStock(FULL);
    notEligible(desk, BILAL, 3);
    const before = desk.getStock();
    const result = desk.distribute(BILAL, "2026-12-14");
    expect(result).toEqual({ ok: false, error: MESSAGES.notEligible });
    expect(desk.getStock()).toEqual(before);
  });
});

describe("R17: an unregistered CNIC is refused", () => {
  it("R17-a: an unregistered CNIC is refused and nothing changes", () => {
    const desk = deskWithStock(FULL);
    const before = desk.getStock();
    const result = desk.distribute(UNKNOWN, "2026-12-14");
    expect(result).toEqual({ ok: false, error: MESSAGES.unknown });
    expect(desk.getStock()).toEqual(before);
  });

  it("R17-b: spaces around an unregistered CNIC are ignored", () => {
    const desk = deskWithStock(FULL);
    const result = desk.distribute(` ${UNKNOWN} `, "2026-12-14");
    expect(result).toEqual({ ok: false, error: MESSAGES.unknown });
  });
});

describe("R18: a family gets ration once a calendar month", () => {
  it("R18-a: a second ration in the same month is refused", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, BILAL, 3);
    expect(desk.distribute(BILAL, "2026-12-05").ok).toBe(true);
    const before = desk.getStock();
    const result = desk.distribute(BILAL, "2026-12-20");
    expect(result).toEqual({ ok: false, error: MESSAGES.already });
    expect(desk.getStock()).toEqual(before);
  });

  it("R18-b: the first day of the next month is allowed", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, BILAL, 3);
    expect(desk.distribute(BILAL, "2026-11-30").ok).toBe(true);
    expect(desk.distribute(BILAL, "2026-12-01").ok).toBe(true);
  });

  it("R18-c: 31 Dec to 1 Jan is allowed", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, BILAL, 3);
    expect(desk.distribute(BILAL, "2026-12-31").ok).toBe(true);
    expect(desk.distribute(BILAL, "2027-01-01").ok).toBe(true);
  });
});

describe("R19: the package must fit on the shelf", () => {
  it("R19-a: stock exactly equal to the package is enough", () => {
    const desk = deskWithStock({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    eligible(desk, FATIMA, 4);
    expect(desk.distribute(FATIMA, "2026-12-14").ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-b: flour one short refuses the whole package", () => {
    const desk = deskWithStock({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
    eligible(desk, FATIMA, 4);
    const before = desk.getStock();
    const result = desk.distribute(FATIMA, "2026-12-14");
    expect(result).toEqual({ ok: false, error: MESSAGES.short });
    expect(desk.getStock()).toEqual(before);
  });

  it("R19-c: one above the package is enough and leaves 1 each", () => {
    const desk = deskWithStock({ flour: 11, rice: 6, sugar: 3, oil: 3, daal: 3 });
    eligible(desk, FATIMA, 4);
    expect(desk.distribute(FATIMA, "2026-12-14").ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 1, rice: 1, sugar: 1, oil: 1, daal: 1 });
  });

  it("R19-d: 5 members gets Large, exactly enough", () => {
    const desk = deskWithStock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    eligible(desk, HAMZA, 5);
    const result = desk.distribute(HAMZA, "2026-12-14");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.package).toEqual(PACKAGES.large);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-e: one short item refuses the whole Large package", () => {
    const desk = deskWithStock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 3 });
    eligible(desk, HAMZA, 6);
    const before = desk.getStock();
    const result = desk.distribute(HAMZA, "2026-12-14");
    expect(result).toEqual({ ok: false, error: MESSAGES.short });
    expect(desk.getStock()).toEqual(before);
  });
});

describe("R20: giving ration reduces the stock", () => {
  it("R20-a: a Small ration takes the Small amounts", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, FATIMA, 4);
    expect(desk.distribute(FATIMA, "2026-12-14").ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it("R20-b: a Large ration takes the Large amounts", () => {
    const desk = deskWithStock({ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 });
    eligible(desk, HAMZA, 6);
    expect(desk.distribute(HAMZA, "2026-12-14").ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R20-c: a refused ration leaves the shelf unchanged", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, FATIMA, 4);
    expect(desk.distribute(FATIMA, "2026-12-05").ok).toBe(true);
    const before = desk.getStock();
    expect(before).toEqual({ flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
    expect(desk.distribute(FATIMA, "2026-12-20").ok).toBe(false);
    expect(desk.getStock()).toEqual(before);
  });
});

describe("R21: every ration gets a slip number", () => {
  it("R21-a: the first ration of the month is RD-2026-12-0001", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, FATIMA, 4);
    const result = desk.distribute(FATIMA, "2026-12-14");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.slip).toBe("RD-2026-12-0001");
  });

  it("R21-b: the second ration of the month is RD-2026-12-0002", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, FATIMA, 4);
    eligible(desk, HAMZA, 5);
    expect(desk.distribute(FATIMA, "2026-12-14").ok).toBe(true);
    const result = desk.distribute(HAMZA, "2026-12-14");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.slip).toBe("RD-2026-12-0002");
  });

  it("R21-c: a refusal does not use a slip number", () => {
    const desk = deskWithStock(FULL);
    expect(desk.distribute(UNKNOWN, "2026-12-14").ok).toBe(false);
    eligible(desk, FATIMA, 4);
    const result = desk.distribute(FATIMA, "2026-12-14");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.slip).toBe("RD-2026-12-0001");
  });

  it("R21-d: the count starts again at 0001 in January", () => {
    const desk = deskWithStock(FULL);
    eligible(desk, FATIMA, 4);
    const december = desk.distribute(FATIMA, "2026-12-14");
    expect(december.ok).toBe(true);
    if (!december.ok) throw new Error(december.error);
    expect(december.slip).toBe("RD-2026-12-0001");

    const january = desk.distribute(FATIMA, "2027-01-02");
    expect(january.ok).toBe(true);
    if (!january.ok) throw new Error(january.error);
    expect(january.slip).toBe("RD-2027-01-0001");
  });
});
