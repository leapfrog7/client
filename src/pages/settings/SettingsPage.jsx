import Validity from "../../components/subscription/Validity";
import { pageFrame } from "../../components/layout/pageFrame";
import { legacyCoverageLabel } from "../../components/subscription/legacyCoverageLabels";
import { cycleNames, expiryText, paymentLabels } from "../../components/subscription/ldceApi";
import { pyqScoresHash, pyqScoresPath, pyqScoresSignIn } from "../../components/homepage/homeLinks";
import AccountSecurity from "./AccountSecurity";
import SignOutButton from "../../components/SignOutButton";
import { useState } from "react";
import PropTypes from "prop-types";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { readSession } from "../../auth/session";
import SettingsSection from "./SettingsSection";
import ReadingPreferences from "./ReadingPreferences";
import StudyProgressSettings from "./StudyProgressSettings";
import { dashboardFeatures, studySectionStatus } from "../../components/dashboard/dashboardModel";
import {
  profileForSettings,
  accessForSettings,
  settingsDate,
} from "./accountPresentation";
const linkClass =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600";
const tones = {
  neutral: "bg-slate-100 text-slate-700",
  green: "bg-emerald-50 text-emerald-800",
  amber: "bg-amber-50 text-amber-800",
  indigo: "bg-indigo-50 text-indigo-800",
};
export default function SettingsPage({ isLoggedIn, access, onRefreshAccess, studyStats, fetchUserStats }) {
  const [refreshing, setRefreshing] = useState(false);
  const { hash } = useLocation();
  const session = readSession(),
    member = isLoggedIn && !!session;
  const profile = profileForSettings(access, session),
    status = accessForSettings(access);
  const staff = access.userType === "Admin";
  const coverage = !access.validity && (access.legacyPaid || access.legacyLdceCoverage || (access.tier === "paid" && !access.subscription))
    ? legacyCoverageLabel(access.legacyLdceCoverage?.code)
    : null;
  const trialEnd = status.trial ? settingsDate(access.trialExpiresAt) : null;
  const refresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshAccess(true);
    } finally {
      setRefreshing(false);
    }
  };
  if (hash === pyqScoresHash) return <Navigate to={session ? pyqScoresPath : pyqScoresSignIn} replace />;

  return (
    <main className={pageFrame + " py-5 sm:py-8"}>
      <Helmet>
        <title>Settings - UnderSigned</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <div className="mb-5">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-indigo-700 hover:underline"
          >
            Back to {member ? "dashboard" : "home"}
          </Link>
          {member && <SignOutButton showLabel showAdminLink={false} />}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Your account and a more comfortable reading experience.
        </p>
      </div>
      <div className="grid min-w-0 items-start gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-4">
          {member ? (
            <>
              <SettingsSection
                id="account-settings"
                title="Account details"
                description="Your registered details are shown here for reference."
              >
                <p className="mb-3 text-sm font-semibold text-emerald-800">Account active</p>
                <dl className="divide-y divide-slate-100">
                  {[
                    ["Name", profile.name],
                    ["Email", profile.email],
                    ["Mobile", profile.mobile],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="min-w-0 py-3 first:pt-0 last:pb-0"
                    >
                      <dt className="text-xs font-medium text-slate-500">
                        {label}
                      </dt>
                      <dd className="mt-1 min-w-0 [overflow-wrap:anywhere] text-sm font-medium text-slate-900">
                        {value || "Not available in this session"}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-xs leading-5 text-slate-500">
                  Need a correction or missing detail? Contact support using
                  your registered mobile number.
                </p>
              </SettingsSection>
              <AccountSecurity key={session.userId} access={access} profileName={profile.name || ""} />
              <SettingsSection id="access-settings" title={staff ? "Staff access" : "LDCE access"}>
                {staff ? <p className="text-sm leading-6 text-us27-brand"><strong>{access.role || "Admin"}</strong> · No expiry or subscription required.</p> : <>
                <span
                  role={status.loading ? "status" : undefined}
                  className={
                    "inline-flex rounded-full px-3 py-1 text-xs font-semibold " +
                    tones[status.tone]
                  }
                >
                  {status.label}
                </span>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {status.description}
                </p>
                {access.validity && (access.validity.cycles?.length > 0 || access.validity.needsReview) &&
                  <div className="mt-4 space-y-2 rounded-xl bg-indigo-50/60 p-4">
                    <h3 className="text-sm font-semibold text-us27-brand">Account validity</h3>
                    <p className="text-sm">{access.validity.plan}</p>
                    <Validity value={access.validity} />
                    {access.legacyAccessEndsAt && <p className="text-sm">Existing access through {expiryText(access.legacyAccessEndsAt)}</p>}
                  </div>}
                {coverage && (
                  <dl className="mt-4 border-t border-slate-100 pt-3 text-sm leading-6">
                    <dt className="font-semibold text-slate-900">LDCE exam coverage</dt>
                    <dd className="font-medium text-us27-brand">{coverage.label}</dd>
                    <dd className="text-slate-600">{coverage.detail}</dd>
                    {access.legacyAccessEndsAt && <dd>Last day of access {expiryText(access.legacyAccessEndsAt)}</dd>}
                  </dl>
                )}
                {access.subscription?.grants?.map(grant => (
                  <dl key={grant.id} className="mt-4 border-t border-slate-100 pt-3 text-sm leading-6">
                    <dt className="font-semibold text-slate-900">{grant.name}</dt>
                    <dd className="font-medium text-us27-brand">{cycleNames(grant.cycles)}</dd>
                    <dd className="text-slate-600">Activated {settingsDate(grant.startsAt)}</dd>
                    <dd className="text-slate-600">
                      {grant.status === "revoked" ? "Study access ended by Admin" : grant.endsAt
                        ? (grant.status === "expired" ? "Ended " : grant.finalPaperDate ? "Access through " : "Provisional expiry ") + expiryText(grant.endsAt)
                        : "Final paper date awaited"}
                    </dd>
                  </dl>
                ))}
                {access.subscription?.payment && (
                  <p role="status" className="mt-3 text-sm font-semibold text-us27-brand">{paymentLabels[access.subscription.payment]}</p>
                )}
                {trialEnd && (
                  <p className="mt-2 text-sm text-slate-700">
                    Trial {access.tier === "trial_expired" ? "ended" : "ends"}:{" "}
                    <span className="font-medium">{trialEnd}</span>
                  </p>
                )}
                {status.trial && (
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Signing in again does not restart or extend the 24-hour
                    trial.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to="/subscribe" className={linkClass}>
                    Subscription details
                  </Link>
                  {status.retry && (
                    <button
                      type="button"
                      disabled={refreshing}
                      onClick={refresh}
                      className={linkClass + " disabled:opacity-50"}
                    >
                      {refreshing ? "Checking…" : "Check access again"}
                    </button>
                  )}
                </div>
                </>}
              </SettingsSection>
            </>
          ) : (
            <SettingsSection
              id="account-settings"
              title="Your account"
              description="Sign in to view your account details and study access. You can adjust reading preferences below without signing in."
            >
              <Link to="/login?returnUrl=%2Fsettings" className={linkClass}>
                Sign in
              </Link>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Your public mock-test login is separate from your member
                account.
              </p>
            </SettingsSection>
          )}
        </div>
        <div className="min-w-0 space-y-4">
          <ReadingPreferences />
          {member && dashboardFeatures(access).includes("topic-quizzes") && (
            <StudyProgressSettings key={session.userId} userId={session.userId} topicsByPaper={studyStats.data}
              status={studySectionStatus(studyStats.status, studyStats.summary, "topicStats")} onRefresh={fetchUserStats} />
          )}

          <SettingsSection id="help-settings" title="Help & account support">
            <div className="flex flex-col items-stretch gap-2">
              <Link to="/reset-password" className={linkClass}>
                Reset password
              </Link>
              <Link to="/FAQs" className={linkClass}>
                Help & FAQs
              </Link>
              <a
                href="mailto:leapfrog.testseries@gmail.com"
                className={linkClass}
              >
                Contact support
              </a>
            </div>
          </SettingsSection>
        </div>
      </div>
    </main>
  );
}
SettingsPage.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  access: PropTypes.object.isRequired,
  onRefreshAccess: PropTypes.func.isRequired,
  studyStats: PropTypes.shape({
    status: PropTypes.string.isRequired,
    data: PropTypes.object.isRequired,
    summary: PropTypes.object,
  }).isRequired,
  fetchUserStats: PropTypes.func.isRequired,
};
