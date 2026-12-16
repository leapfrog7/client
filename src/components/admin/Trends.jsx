import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FiBarChart2, FiChevronDown } from "react-icons/fi";
import { ldceRequest } from "../subscription/ldceApi";
import { money } from "./revenueFormat";

const columns = {
  revenue: [["receipts","Receipts"],["refunds","Refunds"],["other","Credits & adjustments"],["net","Net"]],
  users: [["registrations","Joined"],["trials","Trials"],["activations","Paid activations"]],
};

export default function Trends({ view, revision }) {
  const [open,setOpen] = useState(false), [data,setData] = useState(null);
  const [includeHistory,setIncludeHistory] = useState(false), [failed,setFailed] = useState(false);
  const revenue = view === "revenue";
  useEffect(()=>{
    if (!open) return;
    const controller = new AbortController();
    setFailed(false);
    setData(null);
    ldceRequest("get","/userManagement/trends?view="+view,undefined,controller.signal)
      .then(result=>{if (!controller.signal.aborted) setData(result);})
      .catch(()=>{if (!controller.signal.aborted) setFailed(true);});
    return ()=>controller.abort();
  },[open,view,revision]);
  const rows=data?.rows || [];
  const peak=rows.reduce((n,r)=>Math.max(n, revenue ? r.receipts : r.registrations),1);
  return <section className="rounded-xl bg-slate-50 px-3 sm:px-5">
    <button className="flex min-h-12 w-full items-center gap-2 text-left font-semibold text-us27-brand" aria-expanded={open}
      onClick={()=>setOpen(!open)}><FiBarChart2 aria-hidden size={18} />
      {revenue ? "Monthly revenue & historical total" : "Monthly learner activity"}
      <FiChevronDown aria-hidden className={open ? "ml-auto rotate-180" : "ml-auto"} /></button>
    {open && <div className="space-y-3 pb-4">
      <p className="text-sm">{revenue ? "New journal, all dates in IST. Refunds and credits appear in the month recorded."
        : "All learners by month in IST, excluding staff. Paid activations count each learner once per month, including dated historical records. Upgrades and complimentary grants are excluded."}</p>
      {failed ? <p role="alert">Figures unavailable. Close and reopen to retry.</p> : !data ? <p role="status">Loading figures…</p> : <>
        {revenue && <div className="space-y-2 rounded-lg bg-white p-3">
          <p>Recorded net <strong className="text-us27-brand">{money(data.netPaise)}</strong></p>
          {Number.isSafeInteger(data.historicalPaise) && Number.isSafeInteger(data.combinedPaise) ? <>
          <label className="flex items-start gap-2"><input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-us27-brand"
            checked={includeHistory} onChange={event=>setIncludeHistory(event.target.checked)} />
            Include historical revenue of {money(data.historicalPaise)}</label>
          {includeHistory && <p className="rounded-lg bg-indigo-50 p-3 text-us27-brand" role="status">
            Combined total <strong>{money(data.combinedPaise)}</strong>. Historical revenue stays separate from journal entries and exports.</p>}
          </> : <p>Historical total unavailable. Refresh after the server update.</p>}
        </div>}
        {!rows.length && <p>No activity recorded yet.</p>}
        <div className="max-h-80 overflow-y-auto">
          {rows.map(row=><div key={row.month} className="flex flex-col gap-2 border-t border-slate-200 py-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center gap-3 sm:w-1/4">
              <strong className="w-20 shrink-0 text-us27-brand">{new Date(row.month+"-01T00:00:00Z").toLocaleDateString("en-IN",{month:"short",year:"numeric",timeZone:"UTC"})}</strong>
              <svg aria-hidden viewBox="0 0 100 6" preserveAspectRatio="none" className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200">
                <rect width={100*(revenue ? row.receipts : row.registrations)/peak} height="6" className="fill-indigo-600" />
              </svg>
            </div>
            <dl className={"grid flex-1 gap-2 "+(revenue ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")}>
              {columns[view].map(([key,label])=><div key={key} className="min-w-0">
                <dt className="text-xs text-slate-600">{label}</dt>
                <dd className="break-words font-semibold tabular-nums text-us27-brand">{revenue ? money(row[key]) : row[key]}</dd>
              </div>)}
            </dl>
          </div>)}
        </div>
        {!!rows.length && <p className="text-xs text-slate-600">Bar length shows {revenue ? "gross receipts" : "registrations"} relative to the busiest month.</p>}
      </>}
    </div>}
  </section>;
}
Trends.propTypes = {view:PropTypes.oneOf(["users","revenue"]).isRequired,revision:PropTypes.number};
