import { useState } from "react";
import PropTypes from "prop-types";
import { FiBookOpen, FiCheckCircle, FiClock, FiRefreshCw, FiShare2 } from "react-icons/fi";
import { Trophy } from "lucide-react";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import { formatAccuracy, formatDateTime, formatDuration, formatScore, getAttemptStatusLabel } from "../Admin/mocks/mockFormatters";
import OfficialMockReview from "./OfficialMockReview";
import { getMockMaximumMarks } from "./mockResultSummary";
import useMockMemberToken from "./useMockMemberToken";

const marksFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const iconClass = "h-4 w-4 shrink-0";

function displayNumber(value) {
  return value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? "—" : value;
}

function ScoreDetails({ attempt, test }) {
  const earned = displayNumber(attempt.score);
  const pending = attempt.scoreAvailable === false;
  const max = getMockMaximumMarks(test);
  const closeAt = test.endAt || attempt.windowEndsAt;
  const counts = [
    ["Correct", attempt.correctCount, "text-emerald-900"],
    ["Incorrect", attempt.wrongCount, "text-red-900"],
    ["Blank", attempt.unattemptedCount, "text-us27-brand"],
  ];
  return (
    <div className={"grid min-w-0 gap-3 " + (pending ? "" : "sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]")}>
      <div className={"rounded-lg px-3.5 py-3 sm:px-4 " + (pending ? "bg-amber-50 text-amber-950" : "bg-us27-brand/5 text-us27-brand")}>
        {pending ? (
          <>
            <p className="font-semibold">Score pending</p>
            <p className="mt-1 text-sm leading-relaxed [overflow-wrap:anywhere]">
              {closeAt ? <>Scores are released after <time dateTime={closeAt}>{formatDateTime(closeAt)}</time>.</> : "Scores are released when the mock closes."}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold">Score</p>
            <p className="mt-0.5 flex min-w-0 flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <span className="text-2xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">
                {earned === "—" ? earned : formatScore(earned)}
              </span>
              {earned !== "—" && <span className="text-sm font-medium">{max === null ? "marks" : "/ " + marksFormat.format(max) + " marks"}</span>}
            </p>
          </>
        )}
      </div>
      {!pending && (
        <dl aria-label="Question breakdown" className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,5rem),1fr))] gap-x-3 gap-y-2 rounded-lg bg-slate-50 px-3.5 py-3 sm:px-4">
          {counts.map(([label, value, tone]) => (
            <div key={label} className="min-w-0 [overflow-wrap:anywhere]">
              <dt className="text-sm font-medium text-us27-muted">{label}</dt>
              <dd className={"mt-0.5 text-xl font-semibold tabular-nums " + tone}>{displayNumber(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export default function MockAttemptResultSummary({ result, onRefresh, refreshing, canReview }) {
  const attempt = result.attempt || result;
  const test = result.mockTest || {};
  const status = attempt.status || result.status;
  const receipt = result.attemptId || attempt.attemptId || attempt._id;
  const submissionConfirmed = status !== "expired" && status !== "disqualified";
  const receiptLabel = submissionConfirmed ? "Submission confirmed" : getAttemptStatusLabel(status);
  const windowStatus = test.computedStatus || attempt.mockStatus;
  const paperId = test._id || attempt.mockTestId || attempt.mockTest?._id;
  const windowClosed = windowStatus === "closed" || windowStatus === "archived";
  const paperLink = canReview && paperId && windowStatus === "closed";
  const leaderboard = Boolean(result.leaderboardAvailable ?? test.leaderboardAvailable) && paperId;
  const rank = result.rank ?? attempt.rank;
  const participants = result.totalParticipants ?? attempt.totalParticipants;
  const percentile = result.percentile ?? attempt.percentile;
  const coverage = test.ldceCycle ? "LDCE " + test.ldceCycle : "this paper";
  const scorePending = attempt.scoreAvailable === false;
  const canRefresh = scorePending || windowStatus === "active";
  const meta = [
    ["Accuracy", !scorePending && attempt.accuracy != null ? formatAccuracy(attempt.accuracy) : null],
    ["Time used", attempt.usedSeconds != null ? formatDuration(attempt.usedSeconds) : null],
    ["Submitted", attempt.submittedAt ? formatDateTime(attempt.submittedAt) : null],
    ["Started", attempt.startedAt ? formatDateTime(attempt.startedAt) : null],
  ].filter(([, value]) => value);
  const token = useMockMemberToken();
  const isMember = Boolean(token);

  return (
    <>
      <section aria-labelledby="mock-result-title" className="min-w-0 space-y-3.5 rounded-xl border border-us27-line bg-white p-3.5 sm:space-y-4 sm:p-5">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <h2 id="mock-result-title" className="text-xl font-semibold leading-tight text-us27-brand sm:text-2xl">
              {test.title || attempt.mockTestTitle || "Mock test"}
            </h2>
            {(test.examName || test.ldceCycle) && (
              <p className="mt-1 text-sm text-us27-muted">{[test.examName, test.ldceCycle && coverage].filter(Boolean).join(" · ")}</p>
            )}
          </div>
          {status === "auto_submitted" && <span className="rounded-md bg-slate-100 px-2 py-1 text-sm font-medium text-us27-muted">Auto-submitted</span>}
        </div>

        <p role="status" className={"flex min-w-0 items-start gap-2 rounded-md px-3 py-2 text-sm " +
          (submissionConfirmed ? "bg-emerald-50 text-emerald-950" : "bg-slate-100 text-us27-muted")}>
          {submissionConfirmed ? <FiCheckCircle aria-hidden="true" className={"mt-0.5 " + iconClass} /> : <FiClock aria-hidden="true" className={"mt-0.5 " + iconClass} />}
          <span className="min-w-0 [overflow-wrap:anywhere]">{receiptLabel}{receipt && " · Receipt " + receipt}</span>
        </p>

        <ScoreDetails attempt={attempt} test={test} />
        {meta.length > 0 && (
          <dl className="flex flex-wrap items-baseline gap-x-5 gap-y-2 px-0.5 text-sm">
            {meta.map(([label, value]) => (
              <div key={label} className="min-w-0 [overflow-wrap:anywhere]">
                <dt className="text-us27-muted">{label}</dt>
                <dd className="font-medium tabular-nums text-us27-brand">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="space-y-2.5 border-t border-us27-line pt-3">
          {(!canReview || !windowClosed) && <p className="text-sm leading-relaxed text-us27-muted">
            {windowClosed ? "Question review and PDF downloads are included with active paid mock access." :
              "Paid members can review the questions after the official test closes."}
          </p>}
          {windowClosed && !canReview && <HomeLink to="/subscribe" className="!text-sm no-underline">View subscription</HomeLink>}
          {leaderboard && Number(rank) > 0 && Number(participants) > 0 && (
            <p className="text-sm font-medium tabular-nums text-us27-brand">
              Rank {rank} of {participants}{percentile != null && " · " + percentile + " percentile"}
            </p>
          )}
          <div className="flex min-w-0 flex-wrap gap-2">
            {paperLink && (
              <HomeLink to={"/mock-tests/" + paperId + "/review"} className="no-underline">
                <FiBookOpen aria-hidden="true" className={iconClass} /> Open subscriber paper review
              </HomeLink>
            )}
            {leaderboard && (
              <HomeLink to={"/mock-tests/" + paperId + "/leaderboard"} className="no-underline">
                <Trophy aria-hidden="true" className={iconClass} /> View leaderboard
              </HomeLink>
            )}
            {canRefresh && (
              <HomeButton onClick={onRefresh} variant="text" disabled={refreshing}>
                <FiRefreshCw aria-hidden="true" className={iconClass} /> {refreshing ? "Refreshing…" : "Refresh result"}
              </HomeButton>
            )}
          </div>
        </div>
      </section>
      {canReview && token && windowClosed && receipt && (
        <OfficialMockReview key={receipt + ":" + token} attemptId={receipt} attempt={attempt} test={test} token={token} />
      )}
      <MockResultNextActions isMember={isMember} />
    </>
  );
}

function MockResultNextActions({ isMember }) {
  if (!isMember) {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
        <HomeLink to="/register" className="no-underline">Register free</HomeLink>
        <HomeLink to="/subscribe" className="no-underline">View subscription</HomeLink>
      </div>
    );
  }

  return <ShareMockLink />;
}

function ShareMockLink() {
  const [message, setMessage] = useState("");
  async function share() {
    const url = "https://undersigned.in/mock-tests";
    setMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ title: "UnderSigned Mock Tests", url });
        return;
      }
    } catch (error) {
      if (error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Mock test link copied.");
    } catch {
      setMessage("Copy the mock test link to share it. " + url);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <HomeButton onClick={share} variant="text"><FiShare2 aria-hidden="true" className={iconClass} /> Share mock tests</HomeButton>
      <p role="status" className="min-w-0 text-sm text-us27-muted [overflow-wrap:anywhere]">{message}</p>
    </div>
  );
}

ScoreDetails.propTypes = { attempt: PropTypes.object.isRequired, test: PropTypes.object.isRequired };
MockAttemptResultSummary.propTypes = {
  result: PropTypes.object.isRequired,
  onRefresh: PropTypes.func.isRequired,
  refreshing: PropTypes.bool.isRequired,
  canReview: PropTypes.bool.isRequired,
};
MockResultNextActions.propTypes = { isMember: PropTypes.bool.isRequired };
