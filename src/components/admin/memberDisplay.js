import { ADMIN_ACTION } from "../../pages/Admin/components/AdminUi";

const action = ADMIN_ACTION + " inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none ";
export const primary = action + "bg-us27-brand text-white hover:bg-indigo-900";
export const quiet = action + "bg-slate-100 text-us27-brand hover:bg-indigo-100";
export const danger = action + "bg-rose-50 text-rose-800 hover:bg-rose-100";
export const title = "flex items-center gap-2 text-sm font-semibold text-us27-brand";
export const panel = "min-w-0 space-y-3 rounded-xl bg-slate-50 p-4";
export const pendingTrial = user => user.tier === "trial_not_started" && !user.suspended && user.userType !== "Admin" &&
  (user.trialRequest === "requested" || (!user.trialRequest && user.googleTrialDecision === "review"));
export function accessLabel(user) {
  if (user.userType === "Admin") return user.role || "Admin";
  if (user.tier === "paid") return user.validity?.plan || user.activePlans?.join(" + ") || "Existing subscriber";
  if (pendingTrial(user)) return "Trial requested";
  return ({ trial_active: "Active trial", trial_expired: "Trial expired", paid_expired: "Subscription expired" })[user.tier]
    || (user.trialRequest === "declined" ? "Trial declined" : "Trial not started");
}
export function stamp(date) {
  return date && Number.isFinite(Date.parse(date)) ? new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
  }).format(new Date(date)) + " IST" : "Not recorded";
}
