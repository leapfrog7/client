import { useState } from "react";
import PropTypes from "prop-types";
import { AdminDialog, ADMIN_FIELD } from "../../pages/Admin/components/AdminUi";
import { ldceRequest } from "../subscription/ldceApi";
import { OrderReview } from "./LdceBillingControl";
import { primary, quiet } from "./memberDisplay";
import { money, parseAmount } from "./revenueFormat";

function Correction({ row, save, busy }) {
  const [kind,setKind] = useState("refund"), [value,setValue] = useState("");
  const [reference,setReference] = useState(""), [reason,setReason] = useState("");
  const [requestId] = useState(() => crypto.randomUUID());
  const { remaining, recoverable, revision } = row.balance;
  const restoring = kind === "restore";
  const limit = restoring ? recoverable : remaining;
  const amount = parseAmount(value);
  const valid = amount && amount <= limit;
  const paise = restoring ? amount : -amount;
  return <form className="space-y-3 text-sm" onSubmit={event => {
    event.preventDefault();
    if (valid) void save({ kind:kind === "refund" ? "refund":"adjustment", paise, reference, reason,
      confirm:row.orderId, revision, requestId });
  }}>
    <p className="rounded-xl bg-slate-50 p-3 leading-6">Original receipt <strong>{money(row.paise)}</strong> · {row.reference}<br />
      Remaining balance <strong>{money(remaining)}</strong></p>
    <label className="grid gap-1">Entry type
      <select className={ADMIN_FIELD} value={kind} onChange={e=>setKind(e.target.value)}>
        <option value="refund">Completed refund</option><option value="reduce">Reduce recorded amount</option>
        {!!recoverable && <option value="restore">Reverse a previous reduction</option>}
      </select>
    </label>
    <label className="grid gap-1">Amount in ₹ · up to {money(limit)}
      <input className={ADMIN_FIELD} required value={value} inputMode="decimal" onChange={e=>setValue(e.target.value)} />
    </label>
    {value && !valid && <p role="alert" className="text-rose-800">Enter a positive amount within the limit, with up to two decimal places.</p>}
    <label className="grid gap-1">Refund or correction reference
      <input className={ADMIN_FIELD} required minLength={5} maxLength={64} value={reference} onChange={e=>setReference(e.target.value)} />
    </label>
    <label className="grid gap-1">Reason for this entry
      <input className={ADMIN_FIELD} required minLength={5} maxLength={200} value={reason} onChange={e=>setReason(e.target.value)} />
    </label>
    <div className="space-y-2 rounded-xl bg-amber-50 p-3 leading-5 text-amber-950">
      {!!valid && <p className="font-semibold">Balance after entry {money(remaining+paise)}</p>}
      <p>This entry is permanent. It moves no funds and leaves study access unchanged.</p>
      <label className="flex items-start gap-2" key={[kind,value,reference,reason].join("|")}>
        <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-us27-brand" />
        {kind === "refund" ? "I verified that the refund has already been paid." : "I checked the supporting evidence for this correction."}
      </label>
    </div>
    <button type="submit" className={primary} disabled={!valid || busy}>Record {kind === "refund" ? "refund" : "adjustment"}</button>
  </form>;
}
Correction.propTypes = { row:PropTypes.object.isRequired, save:PropTypes.func.isRequired, busy:PropTypes.bool.isRequired };

export default function RevenueAction({ row, close, saved }) {
  const [busy,setBusy] = useState(false), [error,setError] = useState("");
  const payment = Boolean(row.status);
  async function save(payload) {
    if (busy) return;
    setError(""); setBusy(true);
    try {
      if (payment) {
        const response = await ldceRequest("patch","/userManagement/" + row.userId + "/ldce-subscription/orders/" + row.id,
          { ...payload, revision:row.revision });
        if (!response?.orders?.some(order => order.id === row.id && order.status !== row.status))
          throw new Error("Review unconfirmed. Refresh the queue.");
      } else {
        const response = await ldceRequest("post","/revenue/desk/orders/"+row.orderId+"/entries",payload);
        if (!response?.recorded) throw new Error("Entry unconfirmed. Refresh the journal.");
      }
      saved(payment ? "Payment decision saved." : "Linked entry recorded. Study access is unchanged.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <AdminDialog title={payment ? "Review payment" : "Record a linked entry"} busy={busy}
    description={(row.name || "Account") + " · " + (row.offer?.name || "")} onClose={close}>
    {payment ? <OrderReview order={row} busy={busy} save={save} /> : <Correction row={row} busy={busy} save={save} />}
    {error && <p className="mt-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-900" role="alert">{error}</p>}
    <button className={quiet + " mt-3"} onClick={close}>Cancel</button>
  </AdminDialog>;
}
RevenueAction.propTypes = { row:PropTypes.object.isRequired, close:PropTypes.func.isRequired, saved:PropTypes.func.isRequired };
