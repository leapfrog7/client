import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { ArrowRight, Bookmark, BookOpen, CalendarDays } from "lucide-react";
import { currentToken } from "../../auth/session";
import { fetchReadingProgress } from "../../pages/currentAffairs/api/currentAffairsApi";
import { monthCoverage } from "../../pages/currentAffairs/utils/monthCoverage";
import { fromAccount, loadReading, mergeReading, readingKey } from "../../pages/currentAffairs/utils/readingProgress";
import { HomeLink } from "../homepage/HomeControls";
import { studyLinks } from "../homepage/homeLinks";
import { PlanPrompt } from "./StudyAreas";

const currentAffairs = studyLinks[2].path;
const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const action = "w-fit max-w-full !gap-2 text-sm !no-underline [overflow-wrap:anywhere]";
const icon = "h-4 w-4 shrink-0";

function ReadingOverview({ userId, token }) {
  const [device, setDevice] = useState(() => loadReading(userId));
  const [lookup, setLookup] = useState(null);

  useEffect(() => {
    if (!userId || !token) return;
    const controller = new AbortController();
    const valid = () => !controller.signal.aborted && currentToken() === token;
    const refreshDevice = event => {
      if ((event.key === readingKey(userId) || event.key === null) && valid()) setDevice(loadReading(userId));
    };
    window.addEventListener("storage", refreshDevice);
    fetchReadingProgress({ signal: controller.signal, token, reuseRecent: true })
      .then(data => {
        if (valid()) setLookup({ token, progress: data?.progress?.version === 1 ? fromAccount(data.progress) : null });
      })
      .catch(() => { if (valid()) setLookup({ token, progress: null }); });
    return () => {
      controller.abort();
      window.removeEventListener("storage", refreshDevice);
    };
  }, [userId, token]);

  const account = lookup?.token === token ? lookup?.progress : null;
  const loading = Boolean(userId && token && lookup?.token !== token);
  const { last, marks } = account ? mergeReading(device, account) : device;
  const progress = last ? monthCoverage(token, last.monthKey, marks) : null;
  const read = last
    ? Object.values(marks).filter(mark => mark.read && mark.monthKey === last.monthKey).length
    : 0;

  return (
    <section aria-label="Current Affairs reading" className="min-w-0 space-y-3">
      {last && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-slate-50 px-3.5 py-3.5 sm:px-5 sm:py-4">
          <div className="flex min-w-0 flex-1 basis-48 items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-us27-accent/35 text-us27-brand sm:size-10" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <div className="min-w-0 space-y-0.5 [overflow-wrap:anywhere]">
              <p className="text-xs font-semibold text-us27-muted sm:text-sm">
                {monthLabel.format(new Date(last.monthKey + "-01T00:00:00Z"))}
              </p>
              <h2 className="text-base font-semibold leading-snug text-us27-brand sm:text-lg">{last.title}</h2>
              {progress?.total > 0 ? (
                <p className="text-sm tabular-nums text-us27-muted">{progress.read} of {progress.total} marked read</p>
              ) : read > 0 ? (
                <p className="text-sm tabular-nums text-us27-muted">{read} marked read{account ? "" : " on this device"}</p>
              ) : null}
            </div>
          </div>
          <HomeLink to={currentAffairs} variant="primary" className={action}>
            Continue reading <ArrowRight className={icon} aria-hidden="true" />
          </HomeLink>
        </div>
      )}
      {!last && loading && <p role="status" className="text-sm text-us27-muted">Checking your reading position…</p>}
      <div className="flex min-w-0 flex-wrap gap-2">
        <HomeLink to={currentAffairs + "?view=latest"} variant={last ? "secondary" : "primary"} className={action}>
          <CalendarDays className={icon} aria-hidden="true" /> Browse latest
        </HomeLink>
        <HomeLink to={currentAffairs + "?view=saved"} className={action}>
          <Bookmark className={icon} aria-hidden="true" /> Saved articles
        </HomeLink>
      </div>
    </section>
  );
}

export default function DashboardReading({ userId, hasAccess, checkingAccess }) {
  if (!hasAccess) {
    return checkingAccess
      ? <p role="status" className="text-sm text-us27-muted">Checking study access…</p>
      : <PlanPrompt>Current Affairs is included with Complete Preparation and approved trials.</PlanPrompt>;
  }
  const token = currentToken();
  return <ReadingOverview key={userId} userId={userId} token={token} />;
}

DashboardReading.propTypes = {
  hasAccess: PropTypes.bool.isRequired, checkingAccess: PropTypes.bool.isRequired, userId: PropTypes.string,
};
ReadingOverview.propTypes = { userId: PropTypes.string, token: PropTypes.string };
