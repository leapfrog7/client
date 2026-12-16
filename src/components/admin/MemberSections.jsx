import Validity from "../subscription/Validity";
import StaffRole from "./StaffRole";
import PropTypes from "prop-types";
import { FiActivity, FiCalendar, FiCheckCircle, FiClock, FiKey, FiLock, FiShield, FiUser } from "react-icons/fi";
import { currentToken } from "../../auth/session";
import { SERVER_ORIGIN } from "../../util/serverConfig";
import { cycleNames, expiryText, paymentLabels } from "../subscription/ldceApi";
import { legacyCoverageLabel } from "../subscription/legacyCoverageLabels";
import LegacyCoverageControl from "./LegacyCoverageControl";
import LdceBillingControl from "./LdceBillingControl";
import { accessLabel, danger, panel, pendingTrial, primary, quiet, stamp, title } from "./memberDisplay";

export function Account({ user, start, save }) {
  const editable = user.userType !== "Admin";
  const canApprove = editable && !user.paymentMade && !user.suspended && user.tier === "trial_not_started"
    && !user.trialStartedAt && !user.trialExpiresAt && user.googleTrialDecision !== "granted";
  const pending = pendingTrial(user);
  return <div className="grid gap-4 md:grid-cols-2">
    <section className={panel}>
      <h3 className={title}><FiUser aria-hidden /> Account details</h3>
      <dl className="space-y-2">
        {[["Mobile", user.mobile], ["Email", user.email], ["Joined", stamp(user.createdAt)], ["Account ID", user._id],
          ["Role", user.role || user.userType], ["Historical batch", editable && user.batch]].filter(([,v]) => v).map(([key,value]) =>
          <div key={key} className="grid gap-x-2 sm:grid-cols-[7.5rem_1fr]">
            <dt className="text-slate-500">{key}</dt><dd className="min-w-0 font-medium">{value}</dd>
          </div>)}
      </dl>
      {editable && <button className={quiet} onClick={() => start("profile")}>Edit profile</button>}
    </section>
    {!editable ? <p className={panel}>Staff access has no expiry, LDCE cycle or subscription charge.</p> :
    <section className={panel}>
      <h3 className={title}><FiClock aria-hidden />Trial & study access</h3>
      <p className="font-semibold">{accessLabel(user)}</p>
      <Validity value={user.validity} />
      {!user.validity && user.paymentMade && <p>{legacyCoverageLabel(user.legacyLdceCoverage?.code).label}</p>}
      {user.googleTrialDecision === "granted" && <p>Automatic Google trial</p>}
      {user.trialStartedAt && <p>Trial started {stamp(user.trialStartedAt)}</p>}
      {user.trialExpiresAt && <p>Trial expiry {stamp(user.trialExpiresAt)}</p>}
      {user.trialRequestedAt && <p>Last request {stamp(user.trialRequestedAt)}</p>}
      {user.payment && <p>{paymentLabels[user.payment]}</p>}
      {canApprove && <>
        {user.googleTrialDecision === "review" && <p className="rounded-lg bg-amber-50 p-3 text-amber-950">Check for a previous trial before approving this Google registration.</p>}
        <div className="flex flex-wrap gap-2">
          <button className={primary} onClick={() => start("approve")}>Enable 24-hour trial</button>
          <button className={quiet} onClick={() => start(pending ? "decline_trial" : "queue_trial")}>
            {pending ? "Decline request" : "Record trial request"}</button>
        </div>
      </>}
    </section>}
    <StaffRole user={user} save={save} />
  </div>;
}
export function SignIn({ user, start }) {
  const { google, googlePaused, suspended, recoveryCase } = user;
  if (user.userType === "Admin") return <p>Staff accounts are protected. Use your own Settings to change your password.</p>;
  return <div className="grid gap-4 md:grid-cols-2">
    <section className={panel}>
      <h3 className={title}><FiKey aria-hidden />Sign-in methods</h3>
      <p>Mobile and password · {suspended ? "Suspended" : "Available"}</p>
      <p>Google · {google.linked ? "Linked" : "No active link"}{googlePaused && " · Paused"}</p>
      {google.linked && <p className="text-xs leading-5">Linked {stamp(google.linkedAt)}<br />Last used {stamp(google.lastUsedAt)}</p>}
      {google.mismatch && <p className="text-rose-800">Linked email differs from this account. Verify ownership before proceeding.</p>}
      <div className="flex flex-wrap gap-2">
        <button className={quiet} onClick={() => start(googlePaused ? "resume_google" : "pause_google")}>
          {googlePaused ? "Resume Google sign-in" : "Pause Google sign-in"}</button>
        <button className={quiet} onClick={() => start("end_sessions")}>End sessions</button>
      </div>
    </section>
    <section className={panel}>
      <h3 className={title}><FiShield aria-hidden />Recovery & conflicts</h3>
      <p>{recoveryCase ? (recoveryCase === "identity" ? "Identity conflict under review" : "Account recovery in progress") : "No open case"}</p>
      <p>Verify the original account owner. Use email recovery first. Linked identities stay with their original account.</p>
      <div className="flex flex-wrap gap-2">
        {recoveryCase ? <button className={primary} onClick={() => start("resolve_case")}>Resolve case</button> : <>
          <button className={quiet} onClick={() => start("open_recovery")}>Open recovery case</button>
          <button className={quiet} onClick={() => start("open_identity")}>Open identity conflict</button>
        </>}
        {!suspended && <button className={quiet} onClick={() => start("password")}>Reset password</button>}
      </div>
    </section>
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-rose-50/60 p-4 md:col-span-2">
      <div><h3 className={title}><FiLock aria-hidden />Account access</h3>
        <p className="mt-1">Suspension preserves progress, receipts and original expiry dates.</p></div>
      <button className={suspended ? primary : danger} onClick={() => start(suspended ? "restore" : "suspend")}>
        {suspended ? "Restore account" : "Suspend account"}</button>
    </section>
  </div>;
}
export function Access({ user, start, saved, setBusy }) {
  const editable = user.userType !== "Admin";
  if (!editable) return <p className={panel}>{user.role || "Admin"} · No subscription, exam cycle or expiry applies.</p>;
  const legacyLocked = user.hasLdceOrders || user.hasLdceGrants;
  return <div className="space-y-4">
    <section className={panel}>
      <h3 className={title}><FiCalendar aria-hidden />Subscription & grants</h3>
      {user.payment && <p className="font-medium text-amber-900">{paymentLabels[user.payment]}</p>}
      <p className="font-medium">{accessLabel(user)}</p>
      <Validity value={user.validity} />
      {!user.validity && user.legacyActive && <p>Existing subscriber · {legacyCoverageLabel(user.legacyLdceCoverage?.code).label}</p>}
      {!user.subscription.grants.length && <p>No separate LDCE grants recorded.</p>}
      {user.subscription.grants.map(grant => <div key={grant.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <div><p className="font-semibold">{grant.name} · {grant.status}</p>
          <p>{cycleNames(grant.cycles)}</p>
          <p className="text-xs leading-5">Starts {stamp(grant.startsAt)} · Ends {expiryText(grant.endsAt)}</p></div>
        {editable && grant.source === "complimentary" && grant.status === "active" &&
          <button className={danger} onClick={() => start("revoke_grant", grant)}>Revoke grant</button>}
      </div>)}
      {editable && !user.suspended && <button className={quiet} onClick={() => start("grant")}>Grant complimentary access</button>}
    </section>
    {editable && <>
      <LdceBillingControl userId={user._id} onSaved={saved} onBusy={setBusy} />
      <details className="border-t border-slate-200">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold">Existing LDCE 2026 users</summary>
        <p className="mb-2">{user.legacyLdceCoverage?.code ? legacyCoverageLabel(user.legacyLdceCoverage.code).label : "No manual coverage decision recorded."}
          {user.legacyLdceCoverage?.accessEndsAt && " · Through " + expiryText(user.legacyLdceCoverage.accessEndsAt)}</p>
        {user.paymentMadeDate && <p className="mb-2">Recorded payment date {stamp(user.paymentMadeDate)}</p>}
        <button className={quiet} disabled={legacyLocked} onClick={() => start("legacy")}>
          {user.paymentMade ? "Remove legacy access" : "Enable legacy access"}</button>
        {legacyLocked && <p className="mt-2">Legacy corrections are locked for accounts with orders or grants.</p>}
        <LegacyCoverageControl record={user.legacyLdceCoverage} userId={user._id} baseUrl={SERVER_ORIGIN + "/api/v1/"}
          authHeaders={{ headers: { Authorization: "Bearer " + currentToken() } }} onSaved={saved} onBusy={setBusy} />
      </details>
    </>}
  </div>;
}

export function Activity({ user, go }) {
  const { page, pages, entries } = user.activity;
  return <section>
    <h3 className={title}><FiActivity aria-hidden />Administrative history</h3>
    <p className="mt-1 text-xs text-slate-600">Includes changes recorded since the workspace was introduced.</p>
    {!entries.length && <p className="mt-4">No administrative changes recorded yet.</p>}
    <ol className="mt-3 divide-y divide-slate-200">{entries.map((entry, i) =>
      <li key={i} className="flex items-start gap-3 py-3">
        <FiCheckCircle aria-hidden className="mt-1 shrink-0 text-emerald-700" />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-semibold capitalize">{entry.action.replaceAll("_", " ")}</p>
          <p className="text-xs text-slate-600">{stamp(entry.at)} · {entry.actorName || "Staff"} · {entry.actor}</p>
          {entry.detail && <p>{entry.detail}</p>}{entry.reason && <p>{entry.reason}</p>}
        </div>
      </li>)}</ol>
    {pages > 1 && <div className="flex flex-wrap items-center gap-2">
      <button className={quiet} disabled={page === 1} onClick={() => go(page-1)}>Newer</button>
      <span>{page} of {pages}</span><button className={quiet} disabled={page === pages} onClick={() => go(page+1)}>Older</button>
    </div>}
  </section>;
}
const member = PropTypes.object.isRequired, callback = PropTypes.func.isRequired;
Account.propTypes = { user: member, start: callback, save: callback };
SignIn.propTypes = { user: member, start: callback };
Access.propTypes = { user: member, start: callback, saved: callback, setBusy: callback };
Activity.propTypes = { user: member, go: callback };
