import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ldceRequest, expiryText } from "../../components/subscription/ldceApi";
import { ADMIN_ACTION, ADMIN_INPUT, ADMIN_SELECT } from "./components/AdminUi";

const path = "/ldce-cycles";
const primary = ADMIN_ACTION + " min-h-11 rounded-lg bg-us27-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const secondary = ADMIN_ACTION + " min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-us27-brand disabled:opacity-50";
const input = ADMIN_INPUT + " min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base";
const select = ADMIN_SELECT + " min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base";
const dateFormatter = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });
const paperDate = value => value ? dateFormatter.format(new Date(value + "T00:00:00+05:30")) : "Date pending";
const expiry = value => value ? expiryText(value) : "No expiry recorded";
const changes = { earlier: "Earlier expiry", later: "Later expiry", unchangedExpiry: "Same expiry" };

export default function LdceCalendar() {
  const [cycles, setCycles] = useState(null), [selected, setSelected] = useState(2027);
  const [newYear, setNewYear] = useState("2027"), [reload, setReload] = useState(0);
  const [error, setError] = useState(""), [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    ldceRequest("get", path, undefined, controller.signal)
      .then(result => {
        setCycles(result.cycles);
        setSelected(year => result.cycles.some(cycle => cycle.year === year) ? year : result.cycles[0]?.year || 2027);
        setNewYear(String([2027, 2028].find(year => !result.cycles.some(cycle => cycle.year === year)) || 2029));
      })
      .catch(error => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, [reload]);

  function receive(cycle, message) {
    setNotice(message);
    setCycles(previous => [...previous.filter(item => item.year !== cycle.year), cycle].sort((a, b) => a.year - b.year));
    setSelected(cycle.year);
  }
  async function create(event) {
    event.preventDefault();
    setCreating(true);
    setError("");
    try {
      const record = await ldceRequest("post", path, { year: Number(newYear) });
      receive(record, "LDCE " + record.year + " is in the calendar.");
      setNewYear(String([2027, 2028, 2029].find(year => year !== record.year && !cycles.some(cycle => year === cycle.year)) || record.year + 1));
    } catch (error) {
      setError(error.message);
    } finally {
      setCreating(false);
    }
  }

  const active = cycles?.find(cycle => cycle.year === selected);
  return (
    <section className="min-w-0 space-y-5 text-sm leading-6 text-slate-700">
      <header className="space-y-2">
        <h2 className="text-xl font-bold text-us27-brand sm:text-2xl">LDCE exam cycles</h2>
        <p className="max-w-3xl">Record final paper dates for Section Officers LDCE. Preview how the date changes expiry for passes ending with that cycle.</p>
        <button type="button" className={secondary} disabled={creating} onClick={() => {
          setCycles(null); setError(""); setNotice(""); setReload(value => value + 1);
        }}>Reload calendar</button>
      </header>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-900">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-emerald-900">{notice}</p>}
      {!cycles && !error && <p role="status">Loading exam cycles…</p>}
      {cycles && (
        <>
          <div className="grid items-end gap-4 rounded-xl bg-slate-50 p-4 md:grid-cols-2">
            {cycles.length > 0 && (
              <label className="grid gap-1 font-semibold">
                Saved exam cycle
                <select className={select} value={selected} onChange={event => setSelected(Number(event.target.value))}>
                  {cycles.map(cycle => <option key={cycle.year} value={cycle.year}>LDCE {cycle.year} · {paperDate(cycle.finalPaperDate)}</option>)}
                </select>
              </label>
            )}
            <form className="flex flex-wrap items-end gap-2" onSubmit={create}>
              <label className="grid min-w-24 grow gap-1 font-semibold">
                New cycle year
                <input className={input} type="number" min="2027" max="2099" required value={newYear}
                  onChange={event => setNewYear(event.target.value)} disabled={creating} />
              </label>
              <button type="submit" className={secondary} disabled={creating}>Add pending cycle</button>
            </form>
          </div>
          {active && <CycleSchedule key={active.year + ":" + active.revision} cycle={active} onSaved={receive} />}
        </>
      )}
    </section>
  );
}

function CycleSchedule({ cycle, onSaved }) {
  const [date, setDate] = useState(cycle.finalPaperDate || ""), [reason, setReason] = useState("");
  const [impact, setImpact] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);

  const route = path + "/" + cycle.year;
  const request = { revision: cycle.revision, finalPaperDate: date || null, reason: reason.trim() };
  const changed = request.finalPaperDate !== cycle.finalPaperDate;
  const ready = changed && request.reason.length >= 5;
  function invalidate() { setImpact(null); setConfirm(false); setError(""); }

  async function preview(page = 1) {
    setBusy(true); setError(""); setConfirm(false);
    try {
      setImpact(await ldceRequest("post", route + "/preview", { ...request, page }));
    } catch (error) {
      setImpact(null); setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function apply() {
    if (!confirm || !impact) return;
    setBusy(true); setError("");
    try {
      const result = await ldceRequest("patch", route, { ...request, previewKey: impact.previewKey });
      onSaved(result.cycle, "LDCE " + cycle.year + " calendar updated. " + result.grants + " " +
        (result.grants === 1 ? "grant was" : "grants were") + " updated.");
    } catch (error) {
      setConfirm(false); setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-w-0 space-y-4">
      <form className="grid items-end gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]"
        onSubmit={event => { event.preventDefault(); if (ready) void preview(); }}>
        <div className="sm:col-span-full">
          <h3 className="text-lg font-bold text-slate-900">LDCE {cycle.year}</h3>
          <p>Saved final paper date · {paperDate(cycle.finalPaperDate)}</p>
        </div>
        <label className="grid gap-1 font-semibold">
          Final paper date (IST)
          <input className={input} type="date" min={cycle.year + "-01-01"} max="2099-12-31" value={date} disabled={busy}
            onChange={event => { setDate(event.target.value); invalidate(); }} />
        </label>
        <label className="grid gap-1 font-semibold">
          Schedule reference or reason
          <input className={input} value={reason} minLength={5} maxLength={200} required disabled={busy}
            onChange={event => { setReason(event.target.value); invalidate(); }} />
        </label>
        <button type="submit" className={primary} disabled={busy || !ready}>Preview expiry changes</button>
        <p className="text-slate-600 sm:col-span-full">Use a blank date to return the cycle to pending. Each pass keeps its own activation cap and review period.</p>
      </form>
      {busy && <p role="status">Checking calendar changes…</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-900">{error}</p>}
      {impact && (
        <CalendarImpact impact={impact} busy={busy} onPage={preview} onApply={apply}
          confirmed={confirm} onConfirm={setConfirm} proposedDate={request.finalPaperDate} />
      )}
      <details className="rounded-xl bg-slate-50 px-4 py-2" open={cycle.history.length === 1 ? true : undefined}>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-us27-brand">Schedule history</summary>
        {!cycle.history.length && <p className="pb-3">No date changes recorded.</p>}
        {cycle.history.map(entry => (
          <article key={entry.revision} className="space-y-1 break-words border-t border-slate-200 py-3">
            <p className="font-semibold">{paperDate(entry.previousDate)} → {paperDate(entry.finalPaperDate)}</p>
            <p>{entry.reason}</p>
            <p>{entry.members} member accounts · {entry.grants} grants</p>
            <p className="text-slate-600">{new Date(entry.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST · Admin {entry.by}</p>
          </article>
        ))}
      </details>
    </div>
  );
}

function CalendarImpact({ impact, busy, onPage, onApply, confirmed, onConfirm, proposedDate }) {
  return (
    <section aria-labelledby="calendar-impact" className="space-y-3 rounded-xl bg-slate-50 p-4">
      <h3 id="calendar-impact" className="text-lg font-bold text-slate-900">Proposed expiry changes</h3>
      <p role="status">{paperDate(proposedDate)} · {impact.members} member accounts · {impact.grants} grants</p>
      <p>{impact.earlier} earlier · {impact.later} later · {impact.unchangedExpiry} with the same expiry</p>
      {impact.rows.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-lg bg-white px-3">
          {impact.rows.map(row => (
            <li key={row.grantId} className="grid min-w-0 gap-1 break-words py-3 sm:grid-cols-3 sm:gap-3">
              <div>
                <Link to={"/adminDashboard/users?member=" + row.memberId} target="_blank" rel="noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-us27-brand underline">
                  {row.member} <span className="sr-only">(opens in a new tab)</span>
                </Link>
                <p>{row.plan}{row.isUpgrade && " · upgrade"}</p>
              </div>
              <div><p className="font-semibold">Current expiry</p><p>{expiry(row.before)}</p></div>
              <div><p className="font-semibold">Proposed expiry</p><p>{expiry(row.after)}</p>
                <p className="text-slate-600">{changes[row.kind]}{row.after === row.cappedAt && " · at activation cap"}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {impact.pages > 1 && (
        <nav aria-label="Expiry preview pages" className="flex flex-wrap items-center gap-2">
          <button className={secondary} type="button" disabled={busy || impact.page <= 1} onClick={() => onPage(impact.page - 1)}>Previous</button>
          <span>{impact.page} of {impact.pages}</span>
          <button className={secondary} type="button" disabled={busy || impact.page >= impact.pages} onClick={() => onPage(impact.page + 1)}>Next</button>
        </nav>
      )}
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" className="size-4" checked={confirmed} disabled={busy} onChange={event => onConfirm(event.target.checked)} />
        <span>I reviewed the proposed changes.</span>
      </label>
      <button type="button" className={primary} disabled={busy || !confirmed} onClick={onApply}>Apply calendar update</button>
    </section>
  );
}
CycleSchedule.propTypes = { cycle: PropTypes.object.isRequired, onSaved: PropTypes.func.isRequired };
CalendarImpact.propTypes = {
  impact: PropTypes.object.isRequired, busy: PropTypes.bool.isRequired, onPage: PropTypes.func.isRequired,
  onApply: PropTypes.func.isRequired, confirmed: PropTypes.bool.isRequired, onConfirm: PropTypes.func.isRequired,
  proposedDate: PropTypes.string,
};
