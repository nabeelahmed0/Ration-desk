/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

const CNIC_PATTERN = /^\d{5}-\d{7}-\d{1}$/; // R2
const PHONE_PATTERN = /^03\d{9}$/; // R3

/** R11: the unit each item is counted in. */
export const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

/** R13: what each package holds, chosen by family size. */
export const PACKAGES: Record<"small" | "large", Record<Item, number>> = {
  small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
};

export type PackageName = "small" | "large";

/** R13: 1 to 4 members get Small; 5 or more get Large. */
export function getPackage(members: number): { name: PackageName; items: Record<Item, number> } {
  const name: PackageName = members >= 5 ? "large" : "small";
  return { name, items: { ...PACKAGES[name] } };
}

/** R14: an item is low when it is at or below the Large package amount. */
const LOW_LEVEL: Record<Item, number> = PACKAGES.large;

/** R11: only the five items exist. */
function isItem(value: string): value is Item {
  return (ITEMS as readonly string[]).includes(value);
}

/** R11: every item starts at 0. */
function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

/** R15: continue from the stock the page saved, or start at 0. */
function readStock(saved: DeskData): Record<Item, number> {
  const stock = emptyStock();
  if (saved === null || typeof saved !== "object") return stock;

  const savedStock = (saved as { stock?: unknown }).stock;
  if (savedStock === null || typeof savedStock !== "object") return stock;

  for (const item of ITEMS) {
    const value = (savedStock as Record<string, unknown>)[item];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      stock[item] = value;
    }
  }
  return stock;
}

/** One ration given to one family. It is what makes R18 and R21 possible. */
export type Ration = {
  cnic: string;
  date: string; // like "2026-12-14"
  slip: string; // like "RD-2026-12-0001"
  package: Record<Item, number>;
};

/** Removes the spaces at the start and end of what the volunteer typed. */
function text(value: string): string {
  return value.trim();
}

/** R18, R21: the month is the YYYY-MM part of the ration date. */
function monthOf(date: string): string {
  return text(date).slice(0, 7);
}

/** R18: only a ration in the same calendar month blocks a new one. */
function hasRationInMonth(rations: Ration[], cnic: string, month: string): boolean {
  return rations.some((ration) => ration.cnic === cnic && monthOf(ration.date) === month);
}

/** R21: RD-YYYY-MM-0001, counting the rations already given in that month. */
function makeSlip(rations: Ration[], month: string): string {
  const used = rations.filter((ration) => monthOf(ration.date) === month).length;
  return `RD-${month}-${String(used + 1).padStart(4, "0")}`;
}

/** R3: spaces and dashes are removed from the phone before it is checked. */
function cleanPhone(value: string): string {
  return text(value).replace(/[\s-]/g, "");
}

/** R4: the area must be one of the five desk areas. */
function isArea(value: string): value is Area {
  return (AREAS as readonly string[]).includes(value);
}

/** R7: the desk continues from the data the page saved, or starts empty. */
function readFamilies(saved: DeskData): Family[] {
  if (saved !== null && typeof saved === "object") {
    const families = (saved as { families?: unknown }).families;
    if (Array.isArray(families)) return [...(families as Family[])];
  }
  return [];
}

/** R18, R21: continue from the rations the page saved, or start with none. */
function readRations(saved: DeskData): Ration[] {
  if (saved !== null && typeof saved === "object") {
    const rations = (saved as { rations?: unknown }).rations;
    if (Array.isArray(rations)) return [...(rations as Ration[])];
  }
  return [];
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const [start, middle, end] = cnic.split("-"); // R9
  return `${start}-${"*".repeat(middle.length)}-${end}`;
}

/** R26: a comma or a double quote would break the row, so wrap and double it. */
function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/**
 * R26: the four-section CSV for one month.
 * `families` holds the not-served families in the same order as report.notServed.
 * It returns both parts of the file: the name and the text.
 */
export function reportToCsv(
  month: string,
  report: MonthlyReport,
  families: Family[],
): { name: string; text: string } {
  const lines: string[] = [
    "Summary",
    `Month,${month}`,
    `Families served,${report.familiesServed}`,
    "Families by area",
    ...AREAS.map((area) => `${csvCell(area)},${report.byArea[area]}`),
    "Stock used",
    ...ITEMS.map((item) => {
      const label = item.charAt(0).toUpperCase() + item.slice(1);
      return `${label},${report.stockUsed[item]},${UNITS[item]}`;
    }),
    "Families not served",
  ];

  if (families.length === 0) {
    lines.push("None");
  } else {
    for (const family of families) {
      lines.push(`${csvCell(family.name)},${maskCnic(family.cnic)},${csvCell(family.area)}`);
    }
  }

  return { name: `report-${month}.csv`, text: lines.join("\n") + "\n" };
}

/** R8: income per person decides the status; the exact value is compared, never rounded. */
function statusFor(members: number, income: number): Status {
  const perPerson = income / members;
  if (perPerson <= 8000) return "eligible";
  if (perPerson <= 12000) return "review";
  return "not_eligible";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families = readFamilies(saved);
  const stock = readStock(saved);
  const rations = readRations(saved);

  return {
    registerFamily(input) {
      // The checks run in the spec's order and stop at the first fault (R10).
      const name = text(input.name);
      if (name === "") {
        return { ok: false, error: "Please enter the head of the family's name" }; // R1
      }

      const cnic = text(input.cnic);
      if (!CNIC_PATTERN.test(cnic)) {
        return { ok: false, error: "CNIC must look like 42101-1234567-1" }; // R2
      }

      const phone = cleanPhone(input.phone);
      if (!PHONE_PATTERN.test(phone)) {
        return { ok: false, error: "Phone must be 11 digits and start with 03" }; // R3
      }

      const area = text(input.area);
      if (!isArea(area)) {
        return { ok: false, error: "Area must be one of the five desk areas" }; // R4
      }

      const { members, income } = input;
      if (!Number.isInteger(members) || members < 1 || members > 20) {
        return { ok: false, error: "Family members must be between 1 and 20" }; // R5
      }

      if (!Number.isInteger(income) || income < 0) {
        return { ok: false, error: "Income must be a whole number of rupees" }; // R6
      }

      if (families.some((family) => family.cnic === cnic)) {
        return { ok: false, error: "This family is already registered" }; // R7
      }

      const family: Family = {
        name,
        cnic,
        phone,
        area,
        members,
        income,
        status: statusFor(members, income), // R8
      };
      families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily(cnic) {
      const wanted = text(cnic);
      return families.find((family) => family.cnic === wanted);
    },

    getData() {
      return { families: [...families], stock: { ...stock }, rations: [...rations] }; // R18, R21
    },

    addStock(item, quantity) {
      if (!isItem(item)) {
        return { ok: false, error: "Choose one of the five items" }; // R11
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0" }; // R12
      }
      stock[item] += quantity; // R15: adding only, so stock never goes below 0
      return { ok: true };
    },

    getStock() {
      return { ...stock };
    },

    getLowStockItems() {
      return ITEMS.filter((item) => stock[item] <= LOW_LEVEL[item]); // R14
    },
    // The checks run in the plan's fixed order: R17, R16, R18, R19.
    // Only when all of them pass does the stock go down (R20) and a slip exist (R21).
    distribute(cnic, date) {
      const wanted = text(cnic);
      const family = families.find((f) => f.cnic === wanted); // R17
      if (!family) {
        return { ok: false, error: "No family found with that CNIC" };
      }

      if (family.status === "review") { // R16
        return { ok: false, error: "This family must be checked by a supervisor" };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: "This family is not eligible for ration" };
      }

      const rationDate = text(date);
      const month = monthOf(rationDate);
      if (hasRationInMonth(rations, family.cnic, month)) { // R18
        return { ok: false, error: "This family already got ration this month" };
      }

      const { items } = getPackage(family.members); // R19
      const fits = ITEMS.every((item) => stock[item] >= items[item]); // R19
      if (!fits) {
        return { ok: false, error: "Not enough stock for this package" };
      }

      for (const item of ITEMS) {
        stock[item] -= items[item]; // R20
      }

      const slip = makeSlip(rations, month); // R21
      rations.push({ cnic: family.cnic, date: rationDate, slip, package: items });

      return { ok: true, slip, package: items };
    },

    getMonthlyReport(month) {
      const wanted = text(month);
      const inMonth = rations.filter((ration) => monthOf(ration.date) === wanted); // R22

      // R22: different families, not ration records.
      const served = new Set(inMonth.map((ration) => ration.cnic));

      // R23: every area, even 0, in the fixed order.
      const byArea: Record<Area, number> = {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      };
      for (const family of families) {
        if (served.has(family.cnic) && isArea(family.area)) byArea[family.area] += 1;
      }

      // R24: add up the package amounts, every item, even 0.
      const stockUsed = emptyStock();
      for (const ration of inMonth) {
        for (const item of ITEMS) {
          stockUsed[item] += ration.package[item] ?? 0;
        }
      }

      // R25: eligible families with no ration this month, in registration order.
      const notServed = families
        .filter((family) => family.status === "eligible" && !served.has(family.cnic))
        .map((family) => family.cnic);

      return { familiesServed: served.size, byArea, stockUsed, notServed };
    },
  };
}
