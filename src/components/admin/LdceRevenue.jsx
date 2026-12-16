import PropTypes from "prop-types";
import { FiArrowDownLeft, FiBookOpen, FiCheckCircle, FiClock, FiCreditCard, FiFileText, FiMinusCircle, FiPlusCircle, FiRefreshCw } from "react-icons/fi";
import { money } from "./revenueFormat";
import { stamp } from "./memberDisplay";

export default function LdceRevenue({ data, dated }) {
  const { section, summary, archive, checked, queue } = data;
  const amounts = section === "journal" || section === "archive";
  const items = {
    journal: [
      ["Net recorded",summary?.net,FiBookOpen],["Gross receipts",summary?.gross,FiPlusCircle],
      ["Refunds & credits", (summary?.refunds || 0) + (summary?.credits || 0),FiArrowDownLeft],
      ["Adjustments",summary?.adjustments,FiRefreshCw],
    ],
    review: [
      ["To verify",queue.under_verification || 0,FiCheckCircle],["Resolution due",queue.resolution_due || 0,FiCreditCard],
      ["Waiting for details",queue.needs_info || 0,FiClock],
    ],
    archive: [
      ["Historical total · archive only",archive?.total,FiBookOpen],["Opening balance",archive?.opening,FiPlusCircle],
      ["Dated changes",archive?.change,FiRefreshCw],["Unconfirmed",archive?.pending,FiClock],
    ],
    checks: [
      ["Orders matched",checked?.matched,FiCheckCircle],["Verified orders",checked?.verified,FiCreditCard],
      ["Journal entries",checked?.entries,FiFileText],["Archive rows",checked?.archive,FiMinusCircle],
    ],
  }[section];
  return <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
    <div className={"grid " + (section === "review" ? "grid-cols-3" : "grid-cols-2 lg:grid-cols-4")}>
      {items.map(([label,value,Icon],i) => <div key={label} className={"min-w-0 px-3 py-2.5 sm:px-5 sm:py-5 " +
        (i === 0 ? "bg-us27-brand text-white" : "border-slate-100 text-us27-brand sm:border-l")}>
        <p className={"flex items-start gap-2 text-xs font-medium sm:items-center sm:text-sm " + (i === 0 ? "text-indigo-50" : "text-slate-600")}>
          <Icon aria-hidden size={16} className={"hidden shrink-0 sm:block " + (i === 0 ? "text-yellow-300" : "text-indigo-700")} />{label}
        </p>
        <p className="mt-0.5 text-lg font-bold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-2xl">{amounts ? money(value) : value}</p>
      </div>)}
    </div>
    <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 px-3 py-2 text-xs leading-5 text-slate-600 sm:px-5 sm:text-sm">
      {summary && <>
        <strong className="text-us27-brand">{dated ? "Selected dates" : "All dates"}</strong>
        <span>Subscriptions {money(summary.purchases)}</span><span>Upgrades {money(summary.upgrades)}</span>
        <span>Refunds {money(summary.refunds)}</span><span>Credits {money(summary.credits)}</span>
      </>}
      {archive && <p>Original archive calculation from the opening balance and confirmations dated from {stamp(archive.anchor)}. Pending payments are excluded.</p>}
      {checked && <p>All dates · A missing receipt may predate the journal. No entries are created by running these checks.</p>}
      {section === "review" && <p>All dates · Unverified amounts are excluded from revenue.</p>}
    </div>
  </div>;
}
LdceRevenue.propTypes = { data: PropTypes.object.isRequired, dated: PropTypes.bool.isRequired };
