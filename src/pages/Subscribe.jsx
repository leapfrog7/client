import { trialGuidance } from "../auth/trialGuidance";
import { pageFrame } from "../components/layout/pageFrame";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import PropTypes from "prop-types";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import SubscriptionAccount from "../components/subscription/SubscriptionAccount";
import SubscriptionCheckout from "../components/subscription/SubscriptionCheckout";
import SubscriptionPlans from "../components/subscription/SubscriptionPlans";
import { formatRupees, offerDraft, upgradeAmount } from "../components/subscription/ldceOfferDraft";

export default function Subscribe({ isLoggedIn, accessTier, isAdmin, refreshAccess }) {
  return (
    <main className={pageFrame + " pb-12 pt-7 font-us27 text-us27-ink [overflow-wrap:anywhere] sm:pt-10 lg:pt-12"}>
      <Helmet>
        <title>LDCE subscription plans | UnderSigned</title>
        <link rel="canonical" href="https://undersigned.in/subscribe" />
        <meta name="description" content="Compare UnderSigned study plans for the Section Officers LDCE and check your existing study access." />
      </Helmet>

      <header className="max-w-3xl">
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-us27-brand sm:text-5xl">
          LDCE subscription plans
        </h1>
        <p className="mt-3 text-base leading-7 text-us27-muted sm:text-lg">
          Choose past-paper practice, prepare across the full {offerDraft.cadre} syllabus or explore with a free trial.
        </p>
      </header>

      <div className="mt-6 space-y-7 sm:mt-8 sm:space-y-9">
        {isLoggedIn && (
          <SubscriptionAccount isLoggedIn={isLoggedIn} tier={accessTier} isAdmin={isAdmin} refreshAccess={refreshAccess} />
        )}

        <SubscriptionPlans showRegistration={!isLoggedIn} />
        {isLoggedIn && !isAdmin && <SubscriptionCheckout onVerifiedRefresh={refreshAccess} />}

        <section aria-labelledby="plan-policy-heading" className="rounded-xl bg-slate-50 p-5 sm:p-7">
          <h2 id="plan-policy-heading" className="text-xl font-bold text-us27-brand sm:text-2xl">Plan terms and common questions</h2>
          <dl className="mt-4 grid gap-5 sm:grid-cols-2 sm:gap-6">
            <div>
              <dt className="font-semibold text-us27-brand">Two exam cycles</dt>
              <dd className="mt-1 text-sm leading-6 text-us27-muted">
                Access starts after payment verification and lasts up to 30 calendar months. An earlier cutoff may apply after the final {offerDraft.cadre} paper of the second covered cycle. Settings shows the provisional expiry while the schedule is pending. Plans renew through a new purchase.
              </dd>
            </div>
            <div>
              <dt className="flex items-start gap-2 font-semibold text-us27-brand">
                <ArrowUpRight size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                Upgrade for {formatRupees(upgradeAmount)}
              </dt>
              <dd className="mt-1 text-sm leading-6 text-us27-muted">
                Submit valid proof before your PYQs + Mocks plan expires. The original expiry still applies. If verification finishes after expiry and the upgrade cannot be activated, we’ll arrange a refund or a credit you agree to.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-us27-brand">24-hour trial</dt>
              <dd className="mt-1 text-sm leading-6 text-us27-muted">
                {trialGuidance} One trial per user. Expired subscribers cannot start a trial. The trial includes Paper I and II topic quizzes, full and topic-wise PYQs with online review, and Current Affairs. PYQ result exports and question review for closed mocks in the new cycles require paid access.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-us27-brand">Payment under verification</dt>
              <dd className="mt-1 text-sm leading-6 text-us27-muted">
                While manual payments are in use, we review valid proof by the end of the next working day. Your account shows this status once proof is recorded.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-us27-brand">After expiry</dt>
              <dd className="mt-1 text-sm leading-6 text-us27-muted">
                Your scores and attempt summaries stay available under the existing free-access and ownership rules. Paid questions, explanations and new exports require an active grant.
              </dd>
            </div>
          </dl>
        </section>

        {!isLoggedIn && (
          <SubscriptionAccount isLoggedIn={false} refreshAccess={refreshAccess} />
        )}

        <section aria-labelledby="existing-subscription-heading" className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 sm:p-5">
          <ShieldCheck size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-us27-brand" />
          <div className="min-w-0">
            <h2 id="existing-subscription-heading" className="text-lg font-bold text-us27-brand">Existing LDCE 2026 users</h2>
            <p className="mt-1 text-sm leading-6 text-us27-muted">
              Access for the 2025 and 2026 pair has ended. Activations from 1 December 2025 through 13 December 2026 include LDCE 2027. Check Settings for your account validity or contact support about earlier terms.
            </p>
            <Link to="/terms" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-white px-3 text-sm font-semibold text-us27-brand hover:bg-indigo-50">Read Terms &amp; Conditions</Link>
          </div>
        </section>

      </div>

    </main>
  );
}

Subscribe.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  accessTier: PropTypes.string,
  isAdmin: PropTypes.bool,
  refreshAccess: PropTypes.func.isRequired,
};
