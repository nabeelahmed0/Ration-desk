"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AREAS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { Family, RationDesk, Status } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk"; // R7: the page keeps the desk's data in the browser

const EMPTY_FORM = {
  name: "",
  cnic: "",
  phone: "",
  area: "",
  members: "",
  income: "",
};

type FormFields = typeof EMPTY_FORM;

function statusWords(status: Status): string {
  if (status === "eligible") return "eligible";
  if (status === "review") return "review (a supervisor must check)";
  return "not eligible";
}

/** An empty box becomes NaN, so the desk refuses it instead of reading 0 (R5, R6). */
function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export default function Home() {
  const desk = useRef<RationDesk | null>(null);
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState<FormFields>(EMPTY_FORM);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [cnicToFind, setCnicToFind] = useState("");
  const [found, setFound] = useState<Family | null>(null);
  const [searched, setSearched] = useState(false);

  // R7: start from the saved families, or from an empty desk on the first visit.
  useEffect(() => {
    let saved: unknown = undefined;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {
      saved = undefined;
    }
    desk.current = createRationDesk(saved);
    setReady(true);
  }, []);

  function save(current: RationDesk) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current.getData()));
  }

  function change(field: keyof FormFields) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm({ ...form, [field]: event.target.value });
    };
  }

  // R10: a refused family is saved nowhere and one clear message is shown.
  function onRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = desk.current;
    if (!current) return;

    const result = current.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    });

    if (!result.ok) {
      setMessage({ ok: false, text: result.error });
      return;
    }

    save(current);
    setMessage({
      ok: true,
      text: `Family saved. CNIC ${maskCnic(form.cnic.trim())} is ${statusWords(result.status)}.`, // R9
    });
    setForm(EMPTY_FORM);
  }

  // R9: the lookup shows the masked CNIC, never the full one.
  function onFind(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = desk.current;
    if (!current) return;
    setFound(current.getFamily(cnicToFind) ?? null);
    setSearched(true);
  }

  return (
    <main>
      <h1>Ration Desk</h1>
      <p>Register a family once, so no one gets ration twice.</p>

      <section>
        <h2>Register a family</h2>
        <form onSubmit={onRegister}>
          <label>
            Head of the family
            <input name="name" value={form.name} onChange={change("name")} />
          </label>
          <label>
            CNIC (5 digits, dash, 7 digits, dash, 1 digit)
            <input name="cnic" value={form.cnic} onChange={change("cnic")} />
          </label>
          <label>
            Phone (11 digits, starts with 03)
            <input name="phone" value={form.phone} onChange={change("phone")} />
          </label>
          <label>
            Area
            <select name="area" value={form.area} onChange={change("area")}>
              <option value="">Choose an area</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>
          <label>
            Family members (1 to 20)
            <input
              name="members"
              inputMode="numeric"
              value={form.members}
              onChange={change("members")}
            />
          </label>
          <label>
            Monthly income in rupees
            <input
              name="income"
              inputMode="numeric"
              value={form.income}
              onChange={change("income")}
            />
          </label>
          <button type="submit" disabled={!ready}>
            Save family
          </button>
        </form>
        {message && (
          <p className={message.ok ? "message-ok" : "message-error"}>{message.text}</p>
        )}
      </section>

      <section>
        <h2>Look up a family</h2>
        <form onSubmit={onFind}>
          <label>
            CNIC
            <input
              name="find"
              value={cnicToFind}
              onChange={(event) => setCnicToFind(event.target.value)}
            />
          </label>
          <button type="submit" disabled={!ready}>
            Find
          </button>
        </form>
        {searched && found === null && (
          <p className="message-error">No family found with that CNIC.</p>
        )}
        {found && (
          <dl>
            <dt>Name</dt>
            <dd>{found.name}</dd>
            <dt>CNIC</dt>
            <dd>{maskCnic(found.cnic)}</dd>
            <dt>Area</dt>
            <dd>{found.area}</dd>
            <dt>Status</dt>
            <dd>{statusWords(found.status)}</dd>
          </dl>
        )}
      </section>
    </main>
  );
}
