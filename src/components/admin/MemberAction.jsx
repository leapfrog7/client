import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FiArrowLeft, FiShield } from "react-icons/fi";
import { ADMIN_FIELD } from "../../pages/Admin/components/AdminUi";
import { changedProfile, passwordIsValid, profileValues } from "../../pages/Admin/userManagementUtils";
import { primary, quiet } from "./memberDisplay";

const actions = {
  suspend: ["Suspend account", "Website access and linked sessions will end. The learner’s records stay intact. Trials and subscriptions continue on their original dates."],
  restore: ["Restore account", "The learner can sign in again. Expired trials and subscriptions stay expired."],
  end_sessions: ["End sessions", "Sign out this learner on all website devices and cancel outstanding password reset codes."],
  pause_google: ["Pause Google sign-in", "Block Google linking and sign-in, and end current sessions. The mobile and password route stays available."],
  resume_google: ["Resume Google sign-in", "Allow Google authentication where configured. This ends existing sessions and does not transfer an identity."],
  open_identity: ["Open identity conflict", "Send this account to the conflict queue. Verify ownership separately. No account will be linked, merged or suspended."],
  open_recovery: ["Open recovery case", "Track the recovery request. Verify ownership before resetting a password or changing a contact."],
  resolve_case: ["Resolve case", "Record how the case was handled. Check sign-in restrictions separately."],
  queue_trial: ["Record trial request", "Put a request received through support into the approval queue. Access will stay unchanged."],
  decline_trial: ["Decline request", "Close the request without starting a trial. Support can reopen it after review."],
  grant: ["Grant complimentary access", "Access starts immediately and ends after the selected day in India. This records no payment and creates no upgrade credit."],
  revoke_grant: ["Revoke complimentary access", "End only the selected grant now. Other access and payment records stay intact."],
  approve: ["Enable 24-hour trial", "The trial starts immediately. Check for a previous trial before approval. This action cannot extend an existing trial."],
  legacy: ["Confirm access change", "This records no payment. Only correct an existing entitlement after verifying the learner’s original terms. Past receipts and coverage dates are preserved."],
  profile: ["Save profile", "A mobile change replaces the website login ID. Email is used for recovery. Confirm ownership before changing either contact."],
  password: ["Reset password", "Use only after proof of ownership. This ends earlier sessions and cancels pending recovery codes. No message is sent."],
};
const labels = { name: "Name", email: "Email", mobile: "Mobile number", batch: "Historical batch" };
export default function MemberAction({ user, intent, cancel, save }) {
  const { action, grant } = intent;
  const [name, description] = actions[action];
  const [profile, setProfile] = useState(() => profileValues(user));
  const [issue, setIssue] = useState("");
  const auditedAction = !["approve", "legacy", "profile", "password"].includes(action);
  const back = useRef(null);
  useEffect(() => { back.current?.focus(); }, []);
  function submit(event) {
    event.preventDefault();
    setIssue("");
    const fields = new FormData(event.currentTarget);
    if (action === "profile") {
      const changes = changedProfile(profile, user);
      if (!Object.keys(changes).length) return setIssue("Change at least one profile field.");
      return save("", changes);
    }
    if (action === "password") {
      const password = fields.get("password");
      if (!passwordIsValid(password)) return setIssue("Use at least 6 characters and no more than 72 UTF-8 bytes.");
      if (password !== fields.get("repeat")) return setIssue("The passwords do not match.");
      return save("/reset-password/v2", { password });
    }
    if (action === "approve") return save("/trial-access", { grant: true });
    if (action === "legacy") return save("/legacy-access", { paymentMade: !user.paymentMade });
    const body = { action, version: user.version, confirm: user._id, reason: fields.get("reason").trim() };
    if (body.reason.length < 5) return setIssue("Enter a reason of at least five characters.");
    if (grant) body.grantId = grant.id;
    if (action === "grant") {
      body.plan = fields.get("plan");
      body.cycles = fields.getAll("cycles").map(Number);
      body.lastDay = fields.get("lastDay");
      if (!body.cycles.length) return setIssue("Select a covered cycle.");
    }
    return save("/workspace", body);
  }
  return <form className="mx-auto max-w-xl space-y-4 py-1 text-sm" onSubmit={submit}>
    <button type="button" className={quiet} ref={back} onClick={cancel}><FiArrowLeft aria-hidden /> Back to account</button>
    <h3 className="flex items-center gap-2 text-lg font-semibold text-us27-brand"><FiShield aria-hidden />{name}</h3>
    <p className="rounded-xl bg-amber-50 p-3 leading-6 text-amber-950">{description}</p>
    {action === "legacy" && <p className="font-semibold">{user.paymentMade ? "Remove" : "Enable"} legacy access for {user.name}</p>}
    {grant && <p>{grant.name} · {grant.cycles.join(", ")}</p>}
    {action === "profile" && <div className="grid gap-3 sm:grid-cols-2">
      {Object.keys(profile).filter(key => key !== "batch" || user.batch).map(key => <label key={key} className="grid min-w-0 gap-1">{labels[key]}
        <input className={ADMIN_FIELD} disabled={key === "email" && user.google.linked}
          value={profile[key]} onChange={event => setProfile({ ...profile, [key]: event.target.value })} />
      </label>)}
      {user.google.linked && <p className="text-slate-600 sm:col-span-2">Linked email is protected. Open an identity case to investigate a mismatch.</p>}
    </div>}
    {action === "password" && <div className="grid gap-3 sm:grid-cols-2">
      <label>New password<input className={ADMIN_FIELD} type="password" autoComplete="new-password" name="password" required /></label>
      <label>Repeat password<input className={ADMIN_FIELD} type="password" autoComplete="new-password" name="repeat" required /></label>
    </div>}
    {action === "grant" && <>
      <label className="grid gap-1">Feature access<select name="plan" className={ADMIN_FIELD} required defaultValue="">
        <option value="" disabled>Choose a plan</option>
        <option value="pyq-mocks">PYQs + Mocks</option><option value="complete-preparation">Complete Preparation</option>
      </select></label>
      <fieldset><legend>Covered cycles</legend><div className="flex flex-wrap gap-4">
        {[2027,2028].map(year => <label className="flex min-h-11 items-center gap-2" key={year}>
          <input type="checkbox" name="cycles" value={year} />LDCE {year}</label>)}
      </div></fieldset>
      <label className="grid gap-1">Last day of access (IST, within 30 months)<input type="date" required name="lastDay" className={ADMIN_FIELD} /></label>
    </>}
    {auditedAction && <label className="grid gap-1">Reason for the audit history
      <input className={ADMIN_FIELD} required minLength={5} maxLength={200} name="reason" />
      <span className="text-xs text-slate-600">Keep passwords, private contact details and payment references out of this note.</span>
    </label>}
    <label className="flex min-h-11 items-start gap-2 py-2"><input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-us27-brand" />
      I verified this action for {user.name} · {user.mobile}.</label>
    {issue && <p role="alert" className="text-rose-800">{issue}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="submit" className={["suspend","revoke_grant"].includes(action) ? primary + " !bg-rose-800" : primary}>{name}</button>
      <button type="button" className={quiet} onClick={cancel}>Cancel</button>
    </div>
  </form>;
}
MemberAction.propTypes = {
  user: PropTypes.object.isRequired, intent: PropTypes.object.isRequired, cancel: PropTypes.func.isRequired, save: PropTypes.func.isRequired,
};
