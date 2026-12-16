import { useEffect, useState } from "react";
import Trends from "../../components/admin/Trends";
import Validity from "../../components/subscription/Validity";
import { Link, useSearchParams } from "react-router-dom";
import { FiArrowRight, FiCheckCircle, FiClock, FiCreditCard, FiLock, FiRefreshCw, FiSearch, FiShield, FiUsers } from "react-icons/fi";
import { ADMIN_FIELD } from "./components/AdminUi";
import { readSession } from "../../auth/session";
import { ldceRequest, paymentLabels } from "../../components/subscription/ldceApi";
import { accessLabel, pendingTrial, primary, quiet, stamp } from "../../components/admin/memberDisplay";
import MemberWorkspace from "../../components/admin/MemberWorkspace";

const queues = [
  ["all", "All accounts", FiUsers], ["trials", "Trial requests", FiClock],
  ["cases", "Recovery & conflicts", FiShield], ["payments", "Payment review", FiCreditCard],
  ["suspended", "Suspended", FiLock],
];

export default function UserManagement() {
  const [params, setParams] = useSearchParams();
  const member = params.get("member") || "";
  const [selected, setSelected] = useState(/^[a-f0-9]{24}$/i.test(member) ? member : "");
  const [text, setText] = useState(""), [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all"), [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0), [result, setResult] = useState(null);
  const [error, setError] = useState(""), [loading, setLoading] = useState(true);
  const admin = readSession()?.userType === "Admin";
  const reload = () => setRefresh(n => n + 1);
  function choose(value) { setFilter(value); setPage(1); }
  function close() {
    setSelected("");
    if (member) {
      const next = new URLSearchParams(params);
      next.delete("member");
      setParams(next, { replace: true });
    }
  }
  useEffect(() => {
    const timer = setTimeout(() => {
      if (text.trim() !== query) { setQuery(text.trim()); setPage(1); }
    }, 300);
    return () => clearTimeout(timer);
  }, [text, query]);
  useEffect(() => {
    if (!admin) return;
    const controller = new AbortController();
    const path = "/userManagement/directory?" + new URLSearchParams({ page, filter, q: query });
    setLoading(true);
    setError("");
    ldceRequest("get", path, undefined, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      if (!Array.isArray(data?.rows) || !data.counts || !data.pages) throw new Error("The updated user directory is unavailable on this server.");
      if (page > data.pages) { setPage(data.pages); return; }
      setResult(data);
    }).catch(err => {
      if (!controller.signal.aborted) { setResult(null); setError(err.message); }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [admin, page, filter, query, refresh]);
  if (!admin) return <p role="alert">Sign in as an administrator to manage learners.</p>;
  const busy = loading || query !== text.trim();
  return <section aria-label="User management" className="min-w-0 space-y-5 text-sm text-slate-700">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-semibold tracking-tight text-us27-brand sm:text-2xl">User directory</h2>
      <div className="flex flex-wrap gap-2"><Link className={quiet} to="/adminDashboard/ldce-cycles">Manage exam dates</Link>
      <button className={quiet} onClick={reload} disabled={loading}><FiRefreshCw aria-hidden />Refresh</button></div>
    </div>
    <div className="grid grid-cols-2 gap-2 md:grid-cols-5" aria-label="Account queues">
      {queues.map(([key, label, Icon]) => <button key={key} onClick={() => choose(key)} aria-pressed={key === filter}
        className={"flex min-w-0 items-center justify-between gap-2 rounded-xl p-3 text-left transition-colors md:flex-col md:items-start lg:p-4 " +
          (key === "all" ? "col-span-2 md:col-span-1 " : "") +
          (key === filter ? "bg-us27-brand text-white" : "bg-slate-50 text-slate-700 hover:bg-indigo-50")}>
        <span className="flex items-center gap-2 text-xs font-medium sm:text-sm">
          <Icon aria-hidden className={"shrink-0 " + (key === filter ? "text-yellow-300" : "text-indigo-700")} size={17} />{label}
        </span>
        <strong className="text-lg font-semibold tabular-nums lg:text-2xl">{result?.counts[key]?.toLocaleString("en-IN") ?? "–"}</strong>
      </button>)}
    </div>
    <Trends view="users" revision={refresh} />
    <div className="flex flex-col gap-2 sm:flex-row">
      <label className="relative min-w-0 flex-1">
        <FiSearch aria-hidden className="absolute left-3 top-3.5 text-slate-500" size={16} />
        <input aria-label="Search accounts" type="search" maxLength={100} className={ADMIN_FIELD + " min-h-11 pl-10 placeholder:text-sm"}
          value={text} onChange={event => setText(event.target.value)} placeholder="Name, mobile, email or account ID" />
      </label>
      <select aria-label="Filter accounts" className={ADMIN_FIELD + " min-h-11 sm:w-auto"} value={filter} onChange={event => choose(event.target.value)}>
        {queues.map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        <option value="subscribers">With subscription or grant</option>
        <option value="expired">Expired access</option>
        <option value="staff">Staff accounts</option>
        <option value="other">Without subscription or grant</option>
      </select>
    </div>
    {error && <p role="alert" className="rounded-lg bg-amber-50 p-4 text-amber-950">{error} Use Refresh to try again.</p>}
    {busy && <p role="status">Loading accounts…</p>}
    {!busy && result && <div>
      <p className="mb-2 text-xs text-slate-500" role="status">{result.counts[filter]} matching accounts{query && " · Counts reflect your search"}</p>
      <div className="divide-y divide-slate-200">
        {result.rows.map(user => {
          const badge = user.suspended ? "Suspended" : user.recoveryCase === "identity" ? "Identity conflict"
            : user.recoveryCase ? "Recovery open" : paymentLabels[user.payment] || (pendingTrial(user) ? "Awaiting approval" : "");
          return <article key={user._id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 py-4 md:grid-cols-[1.25fr_1fr_auto]">
            <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
              <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-50 font-semibold uppercase text-indigo-900">{user.name?.trim()[0] || "?"}</span>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="text-sm font-semibold text-us27-brand sm:text-base">{user.name || "Unnamed account"}</h3>
                <p className="mt-0.5 text-xs leading-5 text-slate-600 sm:text-sm">{user.mobile} · {user.email}</p>
              </div>
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 font-medium">
                {user.tier === "paid" && !user.suspended && <FiCheckCircle aria-hidden className="shrink-0 text-emerald-700" />}{accessLabel(user)}
              </div>
              <Validity value={user.validity} />
              {badge && <span className="inline-block rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900">{badge}</span>}
              {filter === "trials" && <p className="text-xs text-slate-500">{stamp(user.trialRequestedAt || user.createdAt)}</p>}
            </div>
            <button className={filter === "all" ? quiet : primary} aria-label={"Manage " + user.name}
              onClick={() => setSelected(user._id)}>Manage <FiArrowRight aria-hidden /></button>
          </article>;
        })}
      </div>
      {!result.rows.length && <p className="rounded-lg bg-slate-50 px-3 py-6 text-center">No accounts match this selection.</p>}
      {result.pages > 1 && <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-3">
        <button className={quiet} disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
        <span>Page {page} of {result.pages}</span>
        <button className={quiet} disabled={page === result.pages} onClick={() => setPage(p => p + 1)}>Next</button>
      </div>}
    </div>}
    {selected && <MemberWorkspace key={selected} id={selected} initialTab={member || filter === "payments" ? "Access" : filter === "cases" ? "Sign-in" : "Account"}
      onClose={close} onChange={reload} />}
  </section>;
}
