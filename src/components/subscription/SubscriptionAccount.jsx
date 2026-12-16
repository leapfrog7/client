import { useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { trialRequestUrl } from "../../util/trialSupport";
import { readSession } from "../../auth/session";
import { action, focus } from "../navigation/ui";

const primary = action + " bg-us27-brand text-white hover:bg-us27-brand/90 " + focus;
const secondary = action + " bg-white text-us27-brand ring-1 ring-inset ring-slate-300 hover:bg-slate-50 " + focus;
const signIn = "/login?returnUrl=%2Fsubscribe";

const accountCopy = {
  guest: {
    title: "Already have an account?",
    body: "Sign in to see your study access. New to UnderSigned? Create a trial account.",
  },
  admin: {
    title: "Administrator account",
    body: "Manage member access in the Admin dashboard.",
  },
  paid: {
    title: "Your study access is active",
    body: "Open your dashboard to continue your preparation. Check your account settings for your access status.",
  },
  paid_expired: {
    title: "Your study access has ended",
    body: "Open Settings to view saved scores and review your previous subscription.",
  },
  trial_active: {
    title: "Your trial is active",
    body: "Keep studying during your current trial. You can return here to check paid access.",
  },
  trial_expired: {
    title: "Your trial has ended",
    body: "You can still use your account. If you already paid, check whether your study access has been enabled.",
  },
  trial_not_started: {
    title: "Your account is ready",
    body: "Your account needs trial approval. If you already paid, check whether your study access has been enabled.",
  },
  resolving: {
    title: "Checking your study access",
    body: "We’re checking the access on your account.",
  },
  unavailable: {
    title: "Your access status is unavailable",
    body: "Try checking again. You can keep using the account you’re signed in to.",
  },
};

function getStatus(isLoggedIn, tier, isAdmin) {
  if (!isLoggedIn) return "guest";
  if (isAdmin) return "admin";
  if (tier && !["guest", "admin"].includes(tier) && Object.hasOwn(accountCopy, tier)) return tier;
  return tier === "guest" ? "resolving" : "unavailable";
}

export default function SubscriptionAccount({ isLoggedIn, tier, isAdmin, refreshAccess }) {
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");
  const status = getStatus(isLoggedIn, tier, isAdmin);
  const { title, body } = accountCopy[status];

  async function checkAccess() {
    setChecking(true);
    setMessage("");
    try {
      const access = await refreshAccess(true);
      if (access?.userType === "Admin") {
        setMessage("Staff access is active without a subscription.");
      } else if (access?.tier === "paid") {
        setMessage("Paid study access is active.");
      } else if (access && ["trial_active", "trial_expired", "trial_not_started", "paid_expired"].includes(access.tier)) {
        setMessage("Paid access hasn’t been enabled on this account yet.");
      } else {
        setMessage("We couldn’t check access. Please try again.");
      }
    } catch {
      setMessage("We couldn’t check access. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  const canCheck = isLoggedIn && !["paid", "admin", "resolving"].includes(status);
  const canStudy = status === "paid" || status === "trial_active";

  return (
    <section aria-labelledby="subscription-account-title" className="rounded-xl bg-slate-50 px-4 py-5 sm:px-6">
      <h2 id="subscription-account-title" className="text-lg font-bold text-us27-brand" aria-live="polite">
        {title}
      </h2>
      <p className="mt-1 text-sm leading-6 text-us27-muted sm:text-base">{body}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 empty:hidden">
        {status === "guest" && (
          <>
            <Link to={signIn} className={primary}>Sign in</Link>
            <Link to="/register" className={secondary}>Create a trial account</Link>
          </>
        )}
        {status === "admin" && <Link to="/adminDashboard" className={primary}>Admin dashboard</Link>}
        {canStudy && <Link to="/" className={primary}>Continue studying</Link>}
        {status === "paid" && <Link to="/settings" className={secondary}>Account settings</Link>}
        {status === "trial_not_started" && (
          <a className={secondary} href={trialRequestUrl(readSession()?.mobile)} target="_blank" rel="noopener noreferrer">
            Request trial on WhatsApp
          </a>
        )}
        {canCheck && (
          <button
            type="button"
            onClick={checkAccess}
            disabled={checking}
            aria-busy={checking}
            className={secondary + " disabled:cursor-wait disabled:opacity-70"}
          >
            {checking ? "Checking access…" : "Check access"}
          </button>
        )}
      </div>
      <p role="status" className="mt-2 text-sm leading-6 text-us27-muted empty:mt-0">{message}</p>
    </section>
  );
}

SubscriptionAccount.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  tier: PropTypes.string,
  isAdmin: PropTypes.bool,
  refreshAccess: PropTypes.func.isRequired,
};
