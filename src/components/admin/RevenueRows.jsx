import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiAlertCircle, FiArrowUpRight, FiCheckCircle, FiClipboard, FiInbox, FiMinusCircle } from "react-icons/fi";
import { primary, quiet, stamp } from "./memberDisplay";
import { labels, money } from "./revenueFormat";
import { cycleNames } from "../subscription/ldceApi";

function RecordDetails({ row, section, linked }) {
  const facts = [
    ["Record ID",row.id],["Account ID",row.userId],["Order",row.orderId],["Original entry",row.originalId || row.refEntryId],
    ["Offer",row.offer?.version],["Coverage",cycleNames(row.offer?.cycles)],["Reference",row.reference],
    ["Recorded by",row.actor],["Channel",row.channel],["Confirmation",row.confirmedAt && stamp(row.confirmedAt)],
    ["Verification",row.verifiedAt && stamp(row.verifiedAt)],["Note",row.reason || row.note],
  ].filter(([,value])=>value);
  return <details className="mt-1">
    <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-1 text-xs font-semibold text-us27-brand hover:bg-indigo-50">
      <FiClipboard aria-hidden /> Details
    </summary>
    <dl className="space-y-1 rounded-lg bg-slate-50 p-3 text-xs leading-5">
      {facts.map(([title,value])=><div className="sm:flex sm:gap-2" key={title}>
        <dt className="shrink-0 text-slate-500">{title}</dt><dd className="min-w-0 font-medium">{value}</dd>
      </div>)}
      {section === "archive" && <div className="text-slate-600">Historical record · Read only</div>}
    </dl>
    {row.orderId && <button type="button" className={quiet + " mt-2 !min-h-11"} onClick={()=>linked(row.orderId)}>All entries for this order</button>}
  </details>;
}
RecordDetails.propTypes = { row:PropTypes.object.isRequired, section:PropTypes.string.isRequired, linked:PropTypes.func.isRequired };

export default function RevenueRows({ data, open, linked }) {
  const { rows, section } = data;
  if (!rows.length) return <div className="rounded-xl bg-white px-5 py-10 text-center text-sm text-slate-600">
    <FiInbox aria-hidden className="mx-auto mb-3 text-indigo-500" size={25} />
    {section === "checks" ? "No exceptions match these filters." : section === "review" ?
      "No payments in this selection." : "No entries in this selection."}
  </div>;
  return <ul className="divide-y divide-slate-200 rounded-xl bg-white px-3 text-sm shadow-sm ring-1 ring-slate-200/70 sm:px-5">
    {rows.map((row,i) => {
      const issue = section === "checks", archive = section === "archive";
      const canReview = ["under_verification","resolution_due"].includes(row.status);
      const canCorrect = row.balance && (row.balance.remaining > 0 || row.balance.recoverable > 0);
      const Icon = issue ? FiAlertCircle : row.paise < 0 ? FiMinusCircle : FiCheckCircle;
      const kind = archive ? (row.confirmed ? "Confirmed" : "Pending") : row.status || row.kind;
      return <li key={row.id + "-" + i} className="grid min-w-0 grid-cols-[1fr_auto] items-start gap-x-3 gap-y-2 py-4 [overflow-wrap:anywhere] lg:grid-cols-[1.3fr_1fr_auto] lg:gap-x-5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-us27-brand sm:text-base">{row.name || "Unmatched account"}</h3>
          {issue ? <p className="mt-1 leading-5">{row.problem}</p> : <>
            <p className="mt-0.5 text-sm text-slate-700">{archive ? labels[row.kind] || row.kind || "Historical record" : row.offer?.name}
              {row.offer?.baseGrantId && section === "review" && " · Upgrade"}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">{stamp(row.at)}</p>
          </>}
          <RecordDetails row={row} section={section} linked={linked} />
        </div>
        <div className="min-w-0 max-w-40 text-right sm:max-w-none lg:text-left">
          {row.paise != null && <p className={"text-base font-semibold tabular-nums " + (row.paise < 0 ? "text-rose-800":"text-us27-brand")}>{money(row.paise)}</p>}
          <p className={"mt-1 inline-flex max-w-full items-center gap-1 rounded-md px-2 py-1 text-xs font-medium " +
            (issue || canReview || kind === "Pending" ? "bg-amber-50 text-amber-900" :
              row.paise < 0 ? "bg-rose-50 text-rose-800" : ["verified","purchase","upgrade","Confirmed"].includes(kind) ?
                "bg-emerald-50 text-emerald-800":"bg-slate-100 text-slate-700")}>
            {(issue || row.paise < 0 || ["purchase","upgrade","verified","Confirmed"].includes(kind)) && <Icon aria-hidden className="shrink-0" />}
            {issue ? row.source : labels[kind] || kind}
          </p>
          {row.balance && row.balance.remaining !== row.paise && <p className="mt-1 text-xs text-slate-600">Remaining {money(row.balance.remaining)}</p>}
        </div>
        <div className="col-span-2 flex flex-wrap items-center gap-2 lg:col-span-1 lg:justify-end">
          {canReview && <button className={primary + " !min-h-11"} onClick={()=>open(row)}>{row.status === "resolution_due" ? "Resolve" : "Review"}</button>}
          {canCorrect && <button className={quiet + " !min-h-11"} onClick={()=>open(row)}>Refund or adjust</button>}
          {row.userId && row.name && <Link to={"/adminDashboard/users?member="+row.userId} aria-label="Open account in User Management"
            className={quiet + " !min-h-11 no-underline"}>Account <FiArrowUpRight aria-hidden /></Link>}
        </div>
      </li>;
    })}
  </ul>;
}
RevenueRows.propTypes = { data:PropTypes.object.isRequired, open:PropTypes.func.isRequired, linked:PropTypes.func.isRequired };
