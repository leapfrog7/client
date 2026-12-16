import StudyAccess from "./StudyAccess";
import { useState } from "react";
import PropTypes from "prop-types";
import { ADMIN_ACTION, ADMIN_INPUT, ADMIN_SELECT } from "../../pages/Admin/components/AdminUi";
import { cycleNames, expiryText, ldceRequest, paymentLabels } from "../subscription/ldceApi";
import { formatRupees } from "../subscription/ldceOfferDraft";

const input = ADMIN_INPUT + " min-h-11 w-full rounded-lg border px-3";
const button = ADMIN_ACTION + " min-h-11 rounded-lg bg-us27-brand px-4 py-2 text-white disabled:opacity-50";

export default function LdceBillingControl({ userId, onSaved, onBusy }) {
  const [data, setData] = useState(null), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const path = "/userManagement/" + encodeURIComponent(userId) + "/ldce-subscription";

  async function request(method, suffix = "", payload) {
    onBusy?.(true); setBusy(true); setMessage("");
    try {
      const result = await ldceRequest(method, path + suffix, payload);
      setData(result);
      if (method === "patch") { setMessage("Subscription record saved."); onSaved?.(); }
    } catch (error) {
      setMessage(error.message);
    } finally {
      onBusy?.(false); setBusy(false);
    }
  }

  const save = (suffix, payload) => request("patch", suffix, { ...payload, revision: data.revision });
  return (
    <details className="mt-5 border-t border-slate-200 pt-2" onToggle={event => {
      if (event.currentTarget.open && !data && !busy) void request("get");
    }}>
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">LDCE payments and grants · Activate or upgrade</summary>
      <div className="space-y-3">
        <button type="button" className={button} disabled={busy} onClick={() => request("get")}>Reload subscription</button>
        {busy && <p role="status" className="text-sm">Checking subscription records…</p>}
        {message && <p role="status" className="text-sm">{message}</p>}
        {data?.manualEnabled === false && <p>Direct activation is off. You can still review submitted payments.</p>}
        <StudyAccess key={data?.revision} options={data?.manualOptions} busy={busy} save={save} userId={userId} />
        {data && !data.orders.length && <p className="text-sm text-slate-700">No new-plan payment records for this account.</p>}
        {data?.orders.map(order => (
          <OrderReview key={order.id + ":" + order.status} order={order} busy={busy} save={payload => save("/orders/" + order.id, payload)} />
        ))}
        {data?.grants.filter(grant => !grant.baseGrantId && grant.source !== "complimentary").map(grant => (
          <GrantEditor key={grant.id + ":" + data.revision} grant={grant} cycleDates={data.cycleDates || {}} busy={busy} save={payload => save("/grants/" + grant.id, payload)} />
        ))}
      </div>
    </details>
  );
}

export function OrderReview({ order, busy, save }) {
  const [decision, setDecision] = useState(""), [reason, setReason] = useState("");
  const [amount, setAmount] = useState(""), [reference, setReference] = useState("");
  const verifying = order.status === "under_verification", resolving = order.status === "resolution_due";
  return (
    <section className="space-y-2 break-words rounded-lg bg-slate-50 p-3 text-sm">
      <h4 className="font-semibold">{order.offer.name} · {formatRupees(order.offer.amount)}</h4>
      <p>{paymentLabels[order.status]} · {cycleNames(order.offer.cycles)}</p>
      <p>Order {order.id}</p>
      {order.reference && <p>Submitted reference {order.reference}</p>}
      {order.proofReceivedAt && <p>Received {new Date(order.proofReceivedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>}
      {order.note && <p>{order.note}</p>}
      {(verifying || resolving) && (
        <form className="grid min-w-0 gap-2" onSubmit={event => {
          event.preventDefault();
          void save({ decision, note: reason, ...(decision === "verify" ? { amount: Number(amount), reference } : {}) });
        }}>
          <label className="grid gap-1 font-semibold">
            Decision
            <select required value={decision} onChange={event => setDecision(event.target.value)} className={ADMIN_SELECT + " min-h-11 w-full rounded-lg border px-3"}>
              <option value="">Select a decision</option>
              {verifying && <><option value="verify">Confirm payment received</option><option value="needs_info">Request more information</option></>}
              {resolving && <><option value="refunded">Confirm refund completed</option><option value="agreed_credit">Record buyer-agreed credit</option></>}
            </select>
          </label>
          {decision === "verify" && <>
            <label className="grid gap-1">Amount received (₹)<input className={input} type="number" min="1" step="1" required value={amount} onChange={event => setAmount(event.target.value)} /></label>
            <label className="grid gap-1">Reference on received payment<input className={input} maxLength={32} required value={reference} onChange={event => setReference(event.target.value)} /></label>
          </>}
          <label className="grid gap-1">Review note visible to the learner<input className={input} required minLength={5} maxLength={200} value={reason} onChange={event => setReason(event.target.value)} /></label>
          {decision && <label key={[decision,amount,reference,reason].join("|")} className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 leading-5 text-amber-950">
            <input required type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-us27-brand" />
            {decision === "verify" ? "I matched the receipt to the bank record. Record it and activate eligible access."
              : decision === "needs_info" ? "The learner can see this note. Return the proof for clarification."
                : "I verified the completed refund or agreed credit. This only records the decision."}
          </label>}
          <button type="submit" disabled={busy || !decision} className={button + " justify-self-start"}>Save payment decision</button>
        </form>
      )}
    </section>
  );
}

function GrantEditor({ grant, cycleDates, busy, save }) {
  const [cycles, setCycles] = useState(grant.cycles);
  const [finalPaperDate, setPaperDate] = useState(grant.finalPaperDate || "");
  const [reviewDays, setReviewDays] = useState(grant.reviewDays ?? 30);
  const paperDate = finalPaperDate || cycleDates[cycles[1]];
  const midnight = paperDate ? Date.parse(paperDate + "T00:00:00+05:30") : NaN;
  const cutoff = midnight + (Number(reviewDays) + 1) * 86400000;
  const cap = Date.parse(grant.maximumEndsAt);
  const preview = Number.isFinite(cutoff) ? Math.min(cap, cutoff) : cap;
  const [status, setStatus] = useState(grant.status === "revoked" ? "revoked" : "active");
  const [reason, setReason] = useState("");
  return (
    <form className="grid gap-2 rounded-lg bg-slate-50 p-3 text-sm" onSubmit={event => {
      event.preventDefault();
      if (window.confirm("Update this purchase’s exam coverage and any linked upgrade?")) {
        void save({ cycles: cycles.map(Number), finalPaperDate, reviewDays: Number(reviewDays), status, reason });
      }
    }}>
      <h4 className="font-semibold">{grant.name} · {cycleNames(grant.cycles)}</h4>
      <p>{grant.status} · {expiryText(grant.endsAt)}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {cycles.map((year, index) => (
          <label key={index} className="grid gap-1">Cycle {index + 1}
            <input className={input} type="number" min="2027" max="2099" required value={year}
              onChange={event => setCycles(values => values.map((old, i) => i === index ? event.target.value : old))} />
          </label>
        ))}
      </div>
      <label className="grid gap-1">Official final paper date for the second cycle (IST)
        <input type="date" className={input} value={finalPaperDate} onChange={event => setPaperDate(event.target.value)} />
      </label>
      <p className="text-slate-600">Leave the date blank to use the shared calendar for the second covered cycle.</p>
      <label className="grid gap-1">Days of review after the final paper
        <input type="number" className={input} min="0" max="30" required value={reviewDays}
          onChange={event => setReviewDays(event.target.value)} />
      </label>
      {Number.isFinite(preview) && <p>Calculated expiry {expiryText(preview)}{!paperDate && " · provisional"}</p>}
      <label className="grid gap-1">Grant status
        <select className={ADMIN_SELECT + " min-h-11 w-full rounded-lg border px-3"} value={status} onChange={event => setStatus(event.target.value)}>
          <option value="active">Active through expiry</option><option value="revoked">End study access now</option>
        </select>
      </label>
      <label className="grid gap-1">Evidence or reason<input className={input} required minLength={5} maxLength={200} value={reason} onChange={event => setReason(event.target.value)} /></label>
      <button type="submit" disabled={busy} className={button + " justify-self-start"}>Save grant coverage</button>
      {!!grant.adjustments?.length && <p>{grant.adjustments.length} audited coverage changes recorded.</p>}
    </form>
  );
}

LdceBillingControl.propTypes = { userId: PropTypes.string.isRequired, onSaved: PropTypes.func, onBusy: PropTypes.func };
OrderReview.propTypes = { order: PropTypes.object.isRequired, busy: PropTypes.bool.isRequired, save: PropTypes.func.isRequired };
GrantEditor.propTypes = {
  grant: PropTypes.object.isRequired, cycleDates: PropTypes.object.isRequired,
  busy: PropTypes.bool.isRequired, save: PropTypes.func.isRequired,
};
