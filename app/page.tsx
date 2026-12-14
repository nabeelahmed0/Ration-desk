"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  AREAS,
  ITEMS,
  PACKAGES,
  UNITS,
  createRationDesk,
  maskCnic,
  reportToCsv,
} from "@/lib/ration-desk";
import type { Family, Item, MonthlyReport, RationDesk, Status } from "@/lib/ration-desk";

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

const EMPTY_STOCK_FORM = { item: "", quantity: "" };

const EMPTY_RATION_FORM = { cnic: "", date: "" };

/** R18, R21: the date box starts on today, using the local calendar day. */
function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function itemLabel(item: string): string {
  return item.charAt(0).toUpperCase() + item.slice(1);
}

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
  const [stockTable, setStockTable] = useState<Record<Item, number> | null>(null);
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [stockForm, setStockForm] = useState(EMPTY_STOCK_FORM);
  const [stockMessage, setStockMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [rationForm, setRationForm] = useState(EMPTY_RATION_FORM);
  const [rationMessage, setRationMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [rationResult, setRationResult] = useState<{
    slip: string;
    package: Record<Item, number>;
  } | null>(null);
  const [reportMonth, setReportMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [reportFamilies, setReportFamilies] = useState<Family[]>([]);

  // R7, R15: start from the saved families and stock, or from an empty desk.
  useEffect(() => {
    let saved: unknown = undefined;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {
      saved = undefined;
    }
    const current = createRationDesk(saved);
    desk.current = current;
    setStockTable(current.getStock());
    setLowItems(current.getLowStockItems());
    setRationForm({ cnic: "", date: today() });
    const month = today().slice(0, 7); // R22: the report starts on this month
    setReportMonth(month);
    showReport(current, month);
    setReady(true);
  }, []);

  function save(current: RationDesk) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current.getData()));
  }

  function refreshStock(current: RationDesk) {
    setStockTable(current.getStock());
    setLowItems(current.getLowStockItems());
  }

  // R22 to R25: the desk works out the numbers; the page only shows them.
  function showReport(current: RationDesk, month: string) {
    const next = current.getMonthlyReport(month);
    setReport(next);
    setReportFamilies(
      next.notServed
        .map((cnic) => current.getFamily(cnic))
        .filter((family): family is Family => Boolean(family)),
    );
  }

  function change(field: keyof FormFields) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm({ ...form, [field]: event.target.value });
    };
  }

  function changeStock(field: keyof typeof EMPTY_STOCK_FORM) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setStockForm({ ...stockForm, [field]: event.target.value });
    };
  }

  function changeRation(field: keyof typeof EMPTY_RATION_FORM) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setRationForm({ ...rationForm, [field]: event.target.value });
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

  // R12: one item at a time; a refused amount changes nothing (R15).
  function onAddStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = desk.current;
    if (!current) return;

    const result = current.addStock(stockForm.item, toNumber(stockForm.quantity));

    if (!result.ok) {
      setStockMessage({ ok: false, text: result.error });
      return;
    }

    save(current);
    refreshStock(current);
    setStockMessage({
      ok: true,
      text: `Stock added for ${itemLabel(stockForm.item)}.`,
    });
    setStockForm(EMPTY_STOCK_FORM);
  }

  // R9: the lookup shows the masked CNIC, never the full one.
  function onFind(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = desk.current;
    if (!current) return;
    setFound(current.getFamily(cnicToFind) ?? null);
    setSearched(true);
  }

  // R16 to R21: the desk decides; the page only shows the slip or the refusal.
  function onDistribute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = desk.current;
    if (!current) return;

    const result = current.distribute(rationForm.cnic, rationForm.date);

    if (!result.ok) {
      setRationResult(null);
      setRationMessage({ ok: false, text: result.error });
      return;
    }

    save(current);
    refreshStock(current); // R20: the stock table drops straight away
    if (report) showReport(current, reportMonth); // keep a shown report true
    setRationResult({ slip: result.slip, package: result.package });
    setRationMessage({ ok: true, text: "Ration given." });
    setRationForm({ cnic: "", date: rationForm.date });
  }

  // R22 to R25: show the report for the chosen month.
  function onShowReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = desk.current;
    if (!current || reportMonth === "") return;
    showReport(current, reportMonth);
  }

  // R26: the desk builds the file text; the page only starts the download.
  function onDownload() {
    if (!report) return;
    const { name, text } = reportToCsv(reportMonth, report, reportFamilies);
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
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
        <h2>Stock</h2>
        {lowItems.length > 0 && (
          <p className="message-warning">
            Running low: {lowItems.map(itemLabel).join(", ")}. Order more soon. {/* R14 */}
          </p>
        )}
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Amount</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => (
              <tr key={item} className={lowItems.includes(item) ? "low" : undefined}>
                <td>{itemLabel(item)}</td>
                <td>{stockTable ? stockTable[item] : 0}</td>
                <td>{UNITS[item]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3>Add stock</h3>
        <form onSubmit={onAddStock}>
          <label>
            Item
            <select name="item" value={stockForm.item} onChange={changeStock("item")}>
              <option value="">Choose an item</option>
              {ITEMS.map((item) => (
                <option key={item} value={item}>
                  {itemLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              name="quantity"
              inputMode="numeric"
              value={stockForm.quantity}
              onChange={changeStock("quantity")}
            />
          </label>
          <button type="submit" disabled={!ready}>
            Add stock
          </button>
        </form>
        {stockMessage && (
          <p className={stockMessage.ok ? "message-ok" : "message-error"}>
            {stockMessage.text}
          </p>
        )}
      </section>

      <section>
        <h2>Packages the families get</h2>
        <table>
          <thead>
            <tr>
              <th>Package</th>
              <th>Family size</th>
              {ITEMS.map((item) => (
                <th key={item}>{itemLabel(item)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Small</td>
              <td>1 to 4 members</td>
              {ITEMS.map((item) => (
                <td key={item}>
                  {PACKAGES.small[item]} {UNITS[item]}
                </td>
              ))}
            </tr>
            <tr>
              <td>Large</td>
              <td>5 or more members</td>
              {ITEMS.map((item) => (
                <td key={item}>
                  {PACKAGES.large[item]} {UNITS[item]}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>Give ration</h2>
        <form onSubmit={onDistribute}>
          <label>
            CNIC
            <input name="cnic" value={rationForm.cnic} onChange={changeRation("cnic")} />
          </label>
          <label>
            Date
            <input
              type="date"
              name="date"
              value={rationForm.date}
              onChange={changeRation("date")}
            />
          </label>
          <button type="submit" disabled={!ready}>
            Give ration
          </button>
        </form>
        {rationMessage && (
          <p className={rationMessage.ok ? "message-ok" : "message-error"}>
            {rationMessage.text}
          </p>
        )}
        {rationResult && (
          <div className="ration-slip">
            <p>
              Slip number <strong>{rationResult.slip}</strong> {/* R21 */}
            </p>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Given</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <td>{itemLabel(item)}</td>
                    <td>
                      {rationResult.package[item]} {UNITS[item]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

      <section>
        <h2>Monthly report</h2>
        <form onSubmit={onShowReport}>
          <label>
            Month
            <input
              type="month"
              name="month"
              value={reportMonth}
              onChange={(event) => setReportMonth(event.target.value)}
            />
          </label>
          <button type="submit" disabled={!ready}>
            Show report
          </button>
        </form>

        {report && (
          <>
            <p>
              Month <strong>{reportMonth}</strong>: <strong>{report.familiesServed}</strong>{" "}
              families served. {/* R22 */}
            </p>

            <h3>Families by area</h3>
            <table>
              <thead>
                <tr>
                  <th>Area</th>
                  <th>Families served</th>
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <td>{area}</td>
                    <td>{report.byArea[area]}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Stock used</h3>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Amount</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <td>{itemLabel(item)}</td>
                    <td>{report.stockUsed[item]}</td>
                    <td>{UNITS[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Families not served</h3>
            {reportFamilies.length === 0 ? (
              <p>None</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>CNIC</th>
                    <th>Area</th>
                  </tr>
                </thead>
                <tbody>
                  {reportFamilies.map((family) => (
                    <tr key={family.cnic}>
                      <td>{family.name}</td>
                      <td>{maskCnic(family.cnic)}</td>
                      <td>{family.area}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <button type="button" onClick={onDownload}>
              Download CSV
            </button>
          </>
        )}
      </section>
    </main>
  );
}
