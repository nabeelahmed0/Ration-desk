import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput, RationDesk } from "@/lib/ration-desk";

// Every test is named with the acceptance criterion it checks (R1-a to R10-b),
// so a failing test points straight at specs/01-families/spec.md.

const NAME_MESSAGE = "Please enter the head of the family's name";
const CNIC_MESSAGE = "CNIC must look like 42101-1234567-1";
const PHONE_MESSAGE = "Phone must be 11 digits and start with 03";
const AREA_MESSAGE = "Area must be one of the five desk areas";
const MEMBERS_MESSAGE = "Family members must be between 1 and 20";
const INCOME_MESSAGE = "Income must be a whole number of rupees";
const DUPLICATE_MESSAGE = "This family is already registered";

/** A family that passes every rule, so a test can change just the field it cares about. */
function validInput(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Bilal Ahmed",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 3,
    income: 24000,
    ...overrides,
  };
}

/** The families the desk is holding, read from the saved data (shape from plan.md). */
function savedFamilies(desk: RationDesk): unknown[] {
  const data = desk.getData() as { families?: unknown[] } | undefined;
  return data?.families ?? [];
}

describe("R1: name of the head of the family", () => {
  it("R1-a: an empty name is refused with the name message", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ name: "" }));
    expect(result).toEqual({ ok: false, error: NAME_MESSAGE });
  });

  it("R1-b: a name of three spaces is refused and saves nothing", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ name: "   " }));
    expect(result.ok).toBe(false);
    expect(savedFamilies(desk)).toHaveLength(0);
  });
});

describe("R2: CNIC shape", () => {
  it("R2-a: CNIC 42101-1234567-1 is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(validInput()).ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Bilal Ahmed");
  });

  it("R2-b: CNIC with 6 digits in the middle is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ cnic: "42101-123456-1" }));
    expect(result).toEqual({ ok: false, error: CNIC_MESSAGE });
  });

  it("R2-c: CNIC with 2 digits at the end is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ cnic: "42101-1234567-12" }));
    expect(result).toEqual({ ok: false, error: CNIC_MESSAGE });
  });

  it("R2-d: CNIC without dashes is refused, not repaired", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ cnic: "4210112345671" }));
    expect(result).toEqual({ ok: false, error: CNIC_MESSAGE });
  });
});

describe("R3: phone shape", () => {
  it("R3-a: phone 03001234567 is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(validInput()).ok).toBe(true);
  });

  it("R3-b: a 10 digit phone is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ phone: "0300123456" }));
    expect(result).toEqual({ ok: false, error: PHONE_MESSAGE });
  });

  it("R3-c: a 12 digit phone is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ phone: "030012345678" }));
    expect(result).toEqual({ ok: false, error: PHONE_MESSAGE });
  });

  it("R3-d: phone starting with 02 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ phone: "02001234567" }));
    expect(result).toEqual({ ok: false, error: PHONE_MESSAGE });
  });

  it("R3-e: phone with dashes is cleaned and accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(validInput({ phone: "0300-1234567" })).ok).toBe(true);
  });
});

describe("R4: area", () => {
  it("R4-a: area Orangi is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(validInput({ area: "Orangi" })).ok).toBe(true);
  });

  it("R4-b: area \"Orangi Town\" is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ area: "Orangi Town" }));
    expect(result).toEqual({ ok: false, error: AREA_MESSAGE });
  });

  it("R4-c: a missing area is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ area: "" }));
    expect(result).toEqual({ ok: false, error: AREA_MESSAGE });
  });
});

describe("R5: family members", () => {
  it("R5-a: 1 member is accepted (at the lower limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 1, income: 8000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R5-b: 20 members are accepted (at the upper limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 20, income: 8000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R5-c: 0 members are refused (just below the limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 0 }));
    expect(result).toEqual({ ok: false, error: MEMBERS_MESSAGE });
  });

  it("R5-d: 21 members are refused (just above the limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 21 }));
    expect(result).toEqual({ ok: false, error: MEMBERS_MESSAGE });
  });

  it("R5-e: 4.5 members are refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 4.5 }));
    expect(result).toEqual({ ok: false, error: MEMBERS_MESSAGE });
  });
});

describe("R6: monthly income", () => {
  it("R6-a: income 25000 is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(validInput({ income: 25000 })).ok).toBe(true);
  });

  it("R6-b: income 0 is accepted and eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ income: 0 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R6-c: income -500 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ income: -500 }));
    expect(result).toEqual({ ok: false, error: INCOME_MESSAGE });
  });

  it("R6-d: income 25000.5 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ income: 25000.5 }));
    expect(result).toEqual({ ok: false, error: INCOME_MESSAGE });
  });
});

describe("R7: the same CNIC cannot be saved twice", () => {
  it("R7-a: a duplicate CNIC is refused and the count stays 1", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(validInput()).ok).toBe(true);
    const second = desk.registerFamily(
      validInput({ name: "Sana Bilal", area: "Lyari" }),
    );
    expect(second).toEqual({ ok: false, error: DUPLICATE_MESSAGE });
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R7-b: a refused duplicate leaves the first record unchanged", () => {
    const desk = createRationDesk();
    desk.registerFamily(validInput());
    desk.registerFamily(validInput({ name: "Sana Bilal", area: "Lyari" }));
    const saved = desk.getFamily("42101-1234567-1");
    expect(saved?.name).toBe("Bilal Ahmed");
    expect(saved?.area).toBe("Orangi");
  });
});

describe("R8: status by income per person", () => {
  it("R8-a: Rs 8,000 per person is eligible (at the first limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 3, income: 24000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R8-b: Rs 7,999 per person is eligible (just below the first limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 3, income: 23997 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R8-c: Rs 8,000.33 per person is review (just above the first limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 3, income: 24001 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("review");
  });

  it("R8-d: Rs 12,000 per person is review (at the second limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 3, income: 36000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("review");
  });

  it("R8-e: Rs 12,000.33 per person is not eligible (just above the second limit)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 3, income: 36001 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("not_eligible");
  });

  it("R8-f: Rs 13,000 per person is not eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ members: 1, income: 13000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("not_eligible");
  });
});

describe("R9: the full CNIC is never shown", () => {
  it("R9-a: the CNIC is masked in lookup and in messages", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");

    const desk = createRationDesk();
    desk.registerFamily(validInput());

    const saved = desk.getFamily("42101-1234567-1");
    expect(saved).toBeDefined();
    const shown = maskCnic(saved!.cnic);
    expect(shown).toBe("42101-*******-1");
    expect(shown).not.toContain("1234567");

    const duplicate = desk.registerFamily(validInput({ name: "Sana Bilal" }));
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error).not.toContain("42101-1234567-1");
  });
});

describe("R10: a refusal saves nothing", () => {
  it("R10-a: a bad phone saves no family", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validInput({ phone: "0300123456" }));
    expect(result).toEqual({ ok: false, error: PHONE_MESSAGE });
    expect(savedFamilies(desk)).toHaveLength(0);
  });

  it("R10-b: two faults give one message and change nothing", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(validInput()).ok).toBe(true);

    // The area is checked before the duplicate, so the area message wins.
    const result = desk.registerFamily(
      validInput({ name: "Sana Bilal", area: "Orangi Town" }),
    );
    expect(result).toEqual({ ok: false, error: AREA_MESSAGE });
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Bilal Ahmed");
  });
});
