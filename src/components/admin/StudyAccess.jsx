import PropTypes from "prop-types";
import { ADMIN_FIELD } from "../../pages/Admin/components/AdminUi";
import { primary } from "./memberDisplay";

export default function StudyAccess({ options, userId, busy, save }) {
  if (!options?.length) return null;
  const upgrade = options[0].key === "upgrade";
  return <form className="space-y-3 rounded-xl bg-indigo-50/60 p-4" onSubmit={event=>{
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    save("/activate",{ plan:data.get("plan"), amount:Number(data.get("amount")), note:data.get("note"),
      reference:data.get("reference"), receiptChecked:true, confirm:userId });
  }}>
    <h4 className="font-semibold text-us27-brand">{upgrade ? "Upgrade plan" : "Activate a paid plan"} · LDCE 2027 + LDCE 2028</h4>
    <p>{upgrade ? "The original expiry stays the same." : "Access starts when you confirm."} This records a verified receipt in the new journal. It does not collect a payment.</p>
    <fieldset disabled={busy} className="grid min-w-0 gap-3 sm:grid-cols-2">
      <label>Plan<select className={ADMIN_FIELD} name="plan" required defaultValue="">
        <option value="" disabled>Choose a plan</option>
        {options.map(o=><option key={o.key} value={o.key}>{o.name} · ₹{o.amount}</option>)}
      </select></label>
      <label>Received amount (₹)<input className={ADMIN_FIELD} type="number" min="1" name="amount" required /></label>
      <label>UPI reference<input className={ADMIN_FIELD} name="reference" minLength={10} maxLength={32} required /></label>
      <label>Verification note<input className={ADMIN_FIELD} name="note" minLength={5} maxLength={200} required /></label>
      <label className="flex items-start gap-2 sm:col-span-2"><input className="mt-1" type="checkbox" required />I verified the receipt, member and acceptance of the plan terms.</label>
      <button className={primary} type="submit">{upgrade ? "Record upgrade" : "Record payment & activate"}</button>
    </fieldset>
  </form>;
}
StudyAccess.propTypes = {options:PropTypes.array,userId:PropTypes.string.isRequired,busy:PropTypes.bool,save:PropTypes.func.isRequired};
