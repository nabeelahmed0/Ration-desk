import { describe, expect, it } from "vitest";
import * as deskModule from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

// Every test is named with the acceptance criterion it checks
// (specs/02-stock/spec.md), so a failing test points straight at the rule.
//
// UNITS, PACKAGES and getPackage are planned in tasks 5 to 7 and are not in the
// desk yet. They are declared here so this file still type-checks while red;
// at run time they are undefined and every test that needs them fails.
// R11-d (the form's quantity box and Add stock button) cannot be tested here:
// the desk has no form, so it stays for the screen check.
const { ITEMS, createRationDesk, UNITS, PACKAGES, getPackage } =
  deskModule as typeof deskModule & {
    UNITS: Record<Item, string>;
    PACKAGES: Record<"small" | "large", Record<Item, number>>;
    getPackage: (members: number) => {
      name: "small" | "large";
      items: Record<Item, number>;
    };
  };

const QUANTITY_MESSAGE = "Quantity must be a whole number above 0";
const ITEM_MESSAGE = "Choose one of the five items";

function stock(desk: RationDesk): Record<Item, number> {
  return desk.getStock();
}

function low(desk: RationDesk): Item[] {
  return desk.getLowStockItems();
}

function sorted(items: Item[]): Item[] {
  return [...items].sort();
}

/** A desk with the given stock already added, so a test can start from a known shelf. */
function deskWith(adds: Partial<Record<Item, number>> = {}): RationDesk {
  const desk = createRationDesk();
  for (const [item, quantity] of Object.entries(adds)) {
    const result = desk.addStock(item, quantity);
    expect(result.ok).toBe(true);
  }
  return desk;
}

describe("R11: the five items, each starting at 0", () => {
  it("R11-a: a new desk starts with every item at 0", () => {
    const desk = createRationDesk();
    expect(stock(desk)).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R11-b: every item has its unit, kg except oil in litres", () => {
    expect(UNITS).toEqual({
      flour: "kg",
      rice: "kg",
      sugar: "kg",
      oil: "litres",
      daal: "kg",
    });
  });

  it("R11-c: an unknown item is refused and nothing changes", () => {
    const desk = createRationDesk();
    const result = desk.addStock("salt", 10);
    expect(result).toEqual({ ok: false, error: ITEM_MESSAGE });
    expect(stock(desk)).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });
});

describe("R12: adding stock", () => {
  it("R12-a: adding 25 kg of flour makes flour 25", () => {
    const desk = createRationDesk();
    expect(desk.addStock("flour", 25).ok).toBe(true);
    expect(stock(desk).flour).toBe(25);
  });

  it("R12-b: two deliveries of rice add up to 25", () => {
    const desk = deskWith({ rice: 10 });
    expect(desk.addStock("rice", 15).ok).toBe(true);
    expect(stock(desk).rice).toBe(25);
  });

  it("R12-c: 1 is the smallest allowed amount", () => {
    const desk = deskWith({ flour: 7 });
    expect(desk.addStock("flour", 1).ok).toBe(true);
    expect(stock(desk).flour).toBe(8);
  });

  it("R12-d: quantity 0 is refused and flour stays 7", () => {
    const desk = deskWith({ flour: 7 });
    const result = desk.addStock("flour", 0);
    expect(result).toEqual({ ok: false, error: QUANTITY_MESSAGE });
    expect(stock(desk).flour).toBe(7);
  });

  it("R12-e: quantity -5 is refused and flour stays 7", () => {
    const desk = deskWith({ flour: 7 });
    const result = desk.addStock("flour", -5);
    expect(result).toEqual({ ok: false, error: QUANTITY_MESSAGE });
    expect(stock(desk).flour).toBe(7);
  });

  it("R12-f: quantity 2.5 is refused and flour stays 7", () => {
    const desk = deskWith({ flour: 7 });
    const result = desk.addStock("flour", 2.5);
    expect(result).toEqual({ ok: false, error: QUANTITY_MESSAGE });
    expect(stock(desk).flour).toBe(7);
  });

  it("R12-g: there is no upper limit, 100000 is accepted", () => {
    const desk = deskWith({ flour: 7 });
    expect(desk.addStock("flour", 100000).ok).toBe(true);
    expect(stock(desk).flour).toBe(100007);
  });
});

describe("R13: the Small and Large packages", () => {
  it("R13-a: 4 members get the Small package", () => {
    expect(getPackage(4)).toEqual({
      name: "small",
      items: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
  });

  it("R13-b: 5 members get the Large package", () => {
    expect(getPackage(5)).toEqual({
      name: "large",
      items: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
  });

  it("R13-c: 3 members is Small, just below the switch at 5", () => {
    expect(getPackage(3).name).toBe("small");
  });

  it("R13-d: 6 members is Large, just above the switch at 5", () => {
    expect(getPackage(6).name).toBe("large");
  });

  it("R13-e: both packages hold all five amounts, and each item has a unit", () => {
    expect(Object.keys(PACKAGES).sort()).toEqual(["large", "small"]);
    expect(PACKAGES.small).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    expect(PACKAGES.large).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    expect(Object.keys(PACKAGES.small).sort()).toEqual([...ITEMS].sort());
    expect(Object.keys(PACKAGES.large).sort()).toEqual([...ITEMS].sort());
    for (const item of ITEMS) {
      expect(UNITS[item]).toBeTruthy();
    }
  });
});

describe("R14: an item is low at or below one Large package", () => {
  it("R14-a: every item exactly at its low level is named", () => {
    const desk = deskWith({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    expect(sorted(low(desk))).toEqual(["daal", "flour", "oil", "rice", "sugar"]);
    expect(low(desk)).toHaveLength(5);
  });

  it("R14-b: flour at 21 is just above the low level, so not named", () => {
    const desk = deskWith({ flour: 21, rice: 40, sugar: 9, oil: 9, daal: 9 });
    expect(low(desk)).not.toContain("flour");
    expect(low(desk)).toHaveLength(0);
  });

  it("R14-c: flour at 19 is just below the low level, so named", () => {
    const desk = deskWith({ flour: 19, rice: 40, sugar: 9, oil: 9, daal: 9 });
    expect(low(desk)).toEqual(["flour"]);
  });

  it("R14-d: only sugar and oil are named when only those two are low", () => {
    const desk = deskWith({ flour: 50, rice: 40, sugar: 3, oil: 4, daal: 9 });
    expect(sorted(low(desk))).toEqual(["oil", "sugar"]);
  });

  it("R14-e: no item low means no warning", () => {
    const desk = deskWith({ flour: 50, rice: 40, sugar: 9, oil: 9, daal: 9 });
    expect(low(desk)).toHaveLength(0);
  });

  it("R14-f: a full shelf with sugar at 0 names sugar", () => {
    const desk = deskWith({ flour: 50, rice: 40, oil: 9, daal: 9 });
    expect(low(desk)).toEqual(["sugar"]);
  });
});

describe("R15: stock never goes below 0", () => {
  it("R15-a: a refused -5 leaves flour at 0, not below", () => {
    const desk = createRationDesk();
    expect(desk.addStock("flour", -5).ok).toBe(false);
    expect(stock(desk).flour).toBe(0);
  });

  it("R15-b: a refused 0 leaves flour at 5 and the other items unchanged", () => {
    const desk = deskWith({ flour: 5 });
    expect(desk.addStock("flour", 0).ok).toBe(false);
    expect(stock(desk)).toEqual({ flour: 5, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R15-c: adding 6 to low oil makes 10, clears the warning and changes nothing else", () => {
    const desk = deskWith({ flour: 50, rice: 40, sugar: 9, oil: 4, daal: 9 });
    expect(low(desk)).toEqual(["oil"]);
    expect(desk.addStock("oil", 6).ok).toBe(true);
    expect(stock(desk)).toEqual({ flour: 50, rice: 40, sugar: 9, oil: 10, daal: 9 });
    expect(low(desk)).toHaveLength(0);
  });
});
