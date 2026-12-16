import { useEffect, useState } from "react";
import { FiArchive, FiBookOpen, FiCheckSquare, FiDownload, FiFilter, FiInbox, FiRefreshCw, FiSearch } from "react-icons/fi";
import { ADMIN_FIELD } from "./components/AdminUi";
import { readSession } from "../../auth/session";
import { ldceRequest } from "../../components/subscription/ldceApi";
import { primary, quiet } from "../../components/admin/memberDisplay";
import { descriptions, exportCsv, filters, labels } from "../../components/admin/revenueFormat";
import LdceRevenue from "../../components/admin/LdceRevenue";
import Trends from "../../components/admin/Trends";
import RevenueRows from "../../components/admin/RevenueRows";
import RevenueAction from "../../components/admin/RevenueAction";

const sections = [
  ["journal","Transactions",FiBookOpen],["review","Review queue",FiInbox],
  ["checks","Reconciliation",FiCheckSquare],["archive","Archive",FiArchive],
];
const initial = { section:"journal", q:"", type:"", page:1, from:"", to:"" };
const base = "/revenue/desk?";

export default function RevenueManagement() {
  const [query,setQuery] = useState(initial), [search,setSearch] = useState("");
  const [openFilters,setOpenFilters] = useState(false);
  const [data,setData] = useState(null), [loading,setLoading] = useState(true), [reload,setReload] = useState(0);
  const [error,setError] = useState(""), [message,setMessage] = useState(""), [action,setAction] = useState(null);
  const [exporting,setExporting] = useState(false);
  const { section, type, from, to, page } = query;
  const admin = readSession()?.userType === "Admin";
  const url = base + new URLSearchParams(query);
  const invalid = Boolean(from && to && from > to);
  const busy = loading || invalid || search.trim() !== query.q;
  const shown = data?.section === section && !error && !invalid;
  const dated = Boolean(from || to);
  function update(fields) {
    setMessage("");
    setQuery(q => ({ ...q,page:1,...fields }));
  }
  function changeSection(next) {
    setSearch(""); setOpenFilters(false); setMessage("");
    setQuery({ ...initial, section:next });
  }
  function refresh() { setError(""); setReload(n=>n+1); }
  useEffect(()=>{
    const timer = setTimeout(()=>{
      if (search.trim() !== query.q) setQuery(q=>({ ...q, q:search.trim(), page:1 }));
    },300);
    return ()=>clearTimeout(timer);
  },[search,query.q]);
  useEffect(()=>{
    if (!admin || invalid) return;
    const controller = new AbortController();
    setLoading(true); setError("");
    ldceRequest("get",url,undefined,controller.signal).then(result=>{
      if (controller.signal.aborted) return;
      if (result?.section !== section || !result.queue || !Array.isArray(result.rows) || !Number.isInteger(result.pages))
        throw new Error("This server does not have the updated revenue workspace.");
      if (result.page > result.pages) { setQuery(q=>({...q,page:result.pages})); return; }
      setData(result);
    }).catch(err=>{ if (!controller.signal.aborted) { setError(err.message); setData(null); } })
      .finally(()=>{ if (!controller.signal.aborted) setLoading(false); });
    return ()=>controller.abort();
  },[admin,url,section,reload,invalid]);
  async function download() {
    setExporting(true); setMessage("");
    try {
      exportCsv(await ldceRequest("get",url+"&format=csv"),section);
      setMessage("CSV prepared for all matching rows. Amounts are in paise. Keep the account and record IDs private.");
    } catch (err) { setMessage(err.message); }
    finally { setExporting(false); }
  }
  if (!admin) return <p role="alert">Sign in as an administrator to view revenue.</p>;
  const pending = (data?.queue?.under_verification || 0) + (data?.queue?.resolution_due || 0);
  return <section aria-label="Revenue Management" className="min-w-0 space-y-3 pb-8 text-sm text-slate-700 sm:space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-semibold tracking-tight text-us27-brand sm:text-2xl">Revenue</h2>
      <div className="flex items-center gap-2">
        <button className={quiet + " !min-h-11"} aria-label="Refresh revenue" onClick={refresh} disabled={loading && !invalid}>
          <FiRefreshCw aria-hidden /><span className="hidden sm:inline">Refresh</span></button>
        <button className={primary + " !min-h-11"} disabled={busy || exporting || !shown || !data?.total} onClick={download}>
          <FiDownload aria-hidden />{exporting ? "Preparing…" : "Export CSV"}</button>
      </div>
    </div>
    <div className="grid grid-cols-4 gap-0.5 rounded-xl bg-slate-200/60 p-1 sm:gap-1" aria-label="Revenue views">
      {sections.map(([key,label,Icon])=><button key={key} aria-pressed={section === key} onClick={()=>changeSection(key)}
        className={"relative flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-0.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none sm:flex-row sm:gap-1.5 sm:px-1 sm:text-sm " +
          (section === key ? "bg-white text-us27-brand shadow-sm" : "text-slate-600 hover:bg-white/60")}>
        <Icon aria-hidden size={16} className="shrink-0" /><span className="hidden sm:inline">{label}</span>
        <span aria-hidden className="sm:hidden">{({journal:"Journal",review:"Review",checks:"Checks",archive:"Archive"})[key]}</span>
        <span className="sr-only sm:hidden">{label}</span>
        {key === "review" && pending > 0 && <span className="absolute right-0 top-0 rounded-full bg-yellow-300 px-1 text-xs text-us27-brand sm:static sm:px-1.5">{pending}</span>}
      </button>)}
    </div>
    {message && <p className="rounded-lg bg-indigo-50 p-3 text-us27-brand" role="status">{message}</p>}
    {shown && <LdceRevenue data={data} dated={dated} />}
    {section === "journal" && <Trends view="revenue" revision={reload} />}
    {section === "journal" && <p className="text-sm text-slate-600">For an exceptional refund, use Refund or adjust on the original receipt after returning the funds. This records the refund only. Review study access separately.</p>}
    {section === "archive" && <p className="rounded-lg bg-amber-50 p-3 text-amber-950">This archive retains its original calculations. For the confirmed historical amount and combined total, open Monthly revenue & historical total under Transactions.</p>}
    <div className="space-y-3">
      <p className="text-xs leading-5 text-slate-600 sm:text-sm">{descriptions[section]}</p>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <FiSearch aria-hidden size={16} className="absolute left-3 top-3.5 text-slate-500" />
          <input type="search" aria-label="Search revenue" className={ADMIN_FIELD+" min-h-11 pl-10 placeholder:text-sm"}
            placeholder={section === "checks" ? "ID or issue" : "Search records"} title={section === "checks" ? "Search by account, ID or issue" : "Search by name, ID or reference"} value={search} maxLength={100}
            onChange={e=>setSearch(e.target.value)} />
        </label>
        <button aria-expanded={openFilters} className={(type || dated ? primary : quiet) + " !min-h-11"}
          onClick={()=>setOpenFilters(v=>!v)}><FiFilter aria-hidden />Filters</button>
      </div>
      {openFilters && <div className="grid items-end gap-3 rounded-xl bg-white p-3 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid min-w-0 gap-1 text-xs font-semibold">Show
          <select aria-label="Filter records by type" className={ADMIN_FIELD} value={type} onChange={e=>update({type:e.target.value})}>
            <option value="">{section === "review" ? "All pending reviews" : "All types"}</option>
            {filters[section].map(key=><option key={key} value={key}>{labels[key] || key}</option>)}
          </select>
        </label>
        {section !== "checks" && <>
          <label className="grid min-w-0 gap-1 text-xs font-semibold">From (IST)
            <input type="date" className={ADMIN_FIELD} value={from} onChange={e=>update({from:e.target.value})} /></label>
          <label className="grid min-w-0 gap-1 text-xs font-semibold">Through (IST)
            <input type="date" className={ADMIN_FIELD} value={to} onChange={e=>update({to:e.target.value})} /></label>
        </>}
        <button className={quiet} onClick={()=>changeSection(section)}>Clear filters</button>
        {section !== "checks" && <p className="text-xs text-slate-500 sm:col-span-full">{section === "archive"
          ? "Filters use the original creation date. The opening balance stays fixed."
          : section === "review" ? "Dates use proof submission, or order creation when proof is pending."
            : "Dates filter the totals and list. Type and search filter only the list and CSV."}</p>}
      </div>}
      {!openFilters && (type || dated) && <p className="text-xs font-semibold">
        {[labels[type] || type,from && "From "+from,to && "Through "+to].filter(Boolean).join(" · ")}</p>}
    </div>
    {invalid ? <p role="alert">Choose an end date on or after the start date.</p> :
      error ? <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 p-4 text-amber-950" role="alert">
        {error}<button className={quiet} onClick={refresh}>Retry</button></div> :
        busy ? <p role="status">{section === "checks" ? "Checking orders and historical records…" : "Loading revenue…"}</p> :
          shown && <>
            <p role="status" className="text-xs font-medium text-slate-600">{data.total} {section === "checks" ? (data.total === 1 ? "exception" : "exceptions") : (data.total === 1 ? "matching record" : "matching records")}</p>
            <RevenueRows data={data} open={setAction} linked={orderId=>{
              setSearch(orderId); update({ q:orderId, type:"",from:"",to:"" });
            }} />
            {data.pages > 1 && <nav aria-label="Revenue pages" className="flex flex-wrap items-center justify-end gap-3">
              <button className={quiet} onClick={()=>update({page:page-1})} disabled={page === 1}>Previous</button>
              <span>{page} of {data.pages}</span>
              <button className={quiet} onClick={()=>update({page:page+1})} disabled={page >= data.pages}>Next</button>
            </nav>}
          </>}
    {action && <RevenueAction row={action} close={()=>setAction(null)} saved={text=>{ setAction(null); setMessage(text); refresh(); }} />}
  </section>;
}
