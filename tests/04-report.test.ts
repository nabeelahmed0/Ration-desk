import { describe, expect, it } from "vitest";
import * as deskModule from "@/lib/ration-desk";
import { PACKAGES, createRationDesk } from "@/lib/ration-desk";
import type { Family, Item, MonthlyReport, RationDesk, Status } from "@/lib/ration-desk";

// Every test is named with the acceptance criterion it checks
// (specs/04-report/spec.md), so a failing test points straight at the rule.
// All R22 to R26 criteria are desk or pure-function rules, so each one has a
// test here. The screen and the real download are checked by hand.
//
// reportToCsv is planned in task 9 and is not in the desk yet. It is declared
// here so this file still type-checks while red; at run time it is undefined
// and every R26 test fails. It returns both parts of the file: its name and
// its text, so the file name (R26-a) can be tested too.
const { reportToCsv } = deskModule as typeof deskModule & {
  reportToCsv: (
    report: MonthlyReport,
    families: Family[],
  ) => { name: string; text: string };
};

type TestRation = {
  cnic: string;
  date: string;
  slip: string;
  package: Record<Item, number>;
};

const NO_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

function family(
  name: string,
  cnic: string,
  area: Family["area"],
  members: number,
  status: Status,
): Family {
  return { name, cnic, phone: "03001234567", area, members, income: 0, status };
}

function ration(cnic: string, date: string, pkg: Record<Item, number>): TestRation {
  return { cnic, date, slip: `RD-${date.slice(0, 7)}-0001`, package: { ...pkg } };
}

/** A desk that starts from saved families, stock and rations, as a reload would. */
function deskWith(families: Family[], rations: TestRation[] = []): RationDesk {
  return createRationDesk({ families, stock: { ...NO_STOCK }, rations });
}

const BILAL = family("Bilal Ahmed", "42101-1234567-1", "Orangi", 3, "eligible");
const AYESHA = family("Ayesha Khan", "42101-2222222-2", "Orangi", 3, "review");
const SANA = family("Sana Ali", "42101-3333333-3", "Lyari", 3, "not_eligible");
const HAMZA = family("Hamza Iqbal", "42101-4444444-4", "Malir", 6, "eligible");
const ZAINAB = family("Zainab Bibi", "42102-5555555-5", "Korangi", 2, "eligible");
const YUSUF = family("Yusuf Khan", "42102-6666666-6", "Naya Nazimabad", 1, "eligible");

const SMALL = PACKAGES.small;
const LARGE = PACKAGES.large;

describe("R22: how many families got ration in the month", () => {
  it("R22-a: two families served in December are counted", () => {
    const desk = deskWith(
      [BILAL, HAMZA],
      [ration(BILAL.cnic, "2026-12-05", SMALL), ration(HAMZA.cnic, "2026-12-14", LARGE)],
    );
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
  });

  it("R22-b: a month with no rations has 0 families served", () => {
    const desk = deskWith([BILAL, HAMZA]);
    expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(0);
  });

  it("R22-c: one family served in November is counted as 1", () => {
    const desk = deskWith([HAMZA], [ration(HAMZA.cnic, "2026-11-20", LARGE)]);
    expect(desk.getMonthlyReport("2026-11").familiesServed).toBe(1);
  });

  it("R22-d: a 30 November ration is not counted in December", () => {
    const desk = deskWith(
      [BILAL, HAMZA],
      [ration(HAMZA.cnic, "2026-11-30", LARGE), ration(BILAL.cnic, "2026-12-01", SMALL)],
    );
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });
});

describe("R23: families served in each of the five areas", () => {
  it("R23-a: Orangi 1, Malir 1 and the other three areas 0", () => {
    const desk = deskWith(
      [BILAL, HAMZA],
      [ration(BILAL.cnic, "2026-12-05", SMALL), ration(HAMZA.cnic, "2026-12-14", LARGE)],
    );
    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 1,
      Korangi: 0,
      Lyari: 0,
      Malir: 1,
    });
  });

  it("R23-b: two families in Orangi count as 2", () => {
    const desk = deskWith(
      [BILAL, ZAINAB],
      [ration(BILAL.cnic, "2026-12-05", SMALL), ration(ZAINAB.cnic, "2026-12-20", SMALL)],
    );
    expect(desk.getMonthlyReport("2026-12").byArea.Orangi).toBe(2);
  });

  it("R23-c: a month with no rations shows all five areas at 0", () => {
    const desk = deskWith([BILAL, HAMZA, ZAINAB]);
    expect(desk.getMonthlyReport("2027-01").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
  });
});

describe("R24: how much of each item was used", () => {
  it("R24-a: Small plus Large uses 30/15/6/6/6", () => {
    const desk = deskWith(
      [BILAL, HAMZA],
      [ration(BILAL.cnic, "2026-12-05", SMALL), ration(HAMZA.cnic, "2026-12-14", LARGE)],
    );
    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R24-b: a month with no rations uses 0 of every item", () => {
    const desk = deskWith([BILAL, HAMZA]);
    expect(desk.getMonthlyReport("2027-01").stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R24-c: a November Large ration is not in December's stock used", () => {
    const desk = deskWith(
      [BILAL, HAMZA],
      [ration(HAMZA.cnic, "2026-11-20", LARGE), ration(BILAL.cnic, "2026-12-05", SMALL)],
    );
    expect(desk.getMonthlyReport("2026-12").stockUsed.flour).toBe(10);
  });

  it("R24-d: a 31 December ration is inside December", () => {
    const desk = deskWith([ZAINAB], [ration(ZAINAB.cnic, "2026-12-31", SMALL)]);
    expect(desk.getMonthlyReport("2026-12").stockUsed.flour).toBe(10);
  });
});

describe("R25: eligible families that did not get ration", () => {
  it("R25-a: two eligible families with no ration are listed in registration order", () => {
    const desk = deskWith([ZAINAB, YUSUF]);
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([ZAINAB.cnic, YUSUF.cnic]);
  });

  it("R25-b: review and not-eligible families are never listed", () => {
    const desk = deskWith([AYESHA, SANA]);
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });

  it("R25-c: a family served this month is not listed", () => {
    const desk = deskWith([BILAL], [ration(BILAL.cnic, "2026-12-05", SMALL)]);
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });

  it("R25-d: a family served only last month is listed", () => {
    const desk = deskWith([ZAINAB], [ration(ZAINAB.cnic, "2026-11-30", SMALL)]);
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([ZAINAB.cnic]);
  });

  it("R25-e: every eligible family served means an empty list", () => {
    const desk = deskWith(
      [BILAL, HAMZA],
      [ration(BILAL.cnic, "2026-12-05", SMALL), ration(HAMZA.cnic, "2026-12-14", LARGE)],
    );
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });
});

describe("R26: the CSV file", () => {
  it("R26-a: the file is named report-2026-12.csv", () => {
    const desk = deskWith([BILAL], [ration(BILAL.cnic, "2026-12-05", SMALL)]);
    const report = desk.getMonthlyReport("2026-12");
    expect(reportToCsv(report, []).name).toBe("report-2026-12.csv");
  });

  it("R26-b: the CSV has the four sections in the exact R26-b lines", () => {
    const desk = deskWith(
      [BILAL, ZAINAB, YUSUF],
      [ration(BILAL.cnic, "2026-12-05", SMALL)],
    );
    const report = desk.getMonthlyReport("2026-12");
    const families = report.notServed.map(
      (cnic) => desk.getFamily(cnic) as Family,
    );

    const expected =
      [
        "Summary",
        "Month,2026-12",
        "Families served,1",
        "Families by area",
        "Naya Nazimabad,0",
        "Orangi,1",
        "Korangi,0",
        "Lyari,0",
        "Malir,0",
        "Stock used",
        "Flour,10,kg",
        "Rice,5,kg",
        "Sugar,2,kg",
        "Oil,2,litres",
        "Daal,2,kg",
        "Families not served",
        "Zainab Bibi,42102-*******-5,Korangi",
        "Yusuf Khan,42102-6666666-6,Naya Nazimabad",
      ].join("\n") + "\n";

    expect(reportToCsv(report, families).text).toBe(expected);
  });

  it("R26-c: an empty not-served list writes None", () => {
    const desk = deskWith([BILAL], [ration(BILAL.cnic, "2026-12-05", SMALL)]);
    const report = desk.getMonthlyReport("2026-12");
    expect(reportToCsv(report, []).text.endsWith("Families not served\nNone\n")).toBe(true);
  });

  it("R26-d: a name with a comma is quoted", () => {
    const withComma = family("Khan, Zainab", "42102-5555555-5", "Korangi", 2, "eligible");
    const desk = deskWith([withComma]);
    const report = desk.getMonthlyReport("2026-12");
    const families = report.notServed.map(
      (cnic) => desk.getFamily(cnic) as Family,
    );
    expect(reportToCsv(report, families).text).toContain(
      'Families not served\n"Khan, Zainab",42102-*******-5,Korangi\n',
    );
  });

  it("R26-e: the CNIC in the CSV is masked", () => {
    const desk = deskWith([ZAINAB]);
    const report = desk.getMonthlyReport("2026-12");
    const families = report.notServed.map(
      (cnic) => desk.getFamily(cnic) as Family,
    );
    const text = reportToCsv(report, families).text;
    expect(text).toContain("42102-*******-5");
    expect(text).not.toContain("42102-5555555-5");
  });
});
