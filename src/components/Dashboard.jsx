import { groupStudyStats } from "../data/studyPapers";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiBookOpen, FiCalendar, FiClock, FiFileText, FiLayers, FiList } from "react-icons/fi";
import PropTypes from "prop-types";
import TrialApprovalNotice from "./TrialApprovalNotice";
import { HomeButton, HomeLink } from "./homepage/HomeControls";
import { focus } from "./homepage/ui";
import { pyqScoresHash } from "./homepage/homeLinks";
import { paymentLabels } from "./subscription/ldceApi";
import { dashboardFeatures, latestTopicQuiz, memberStatus, paperSummary, studyPapers, studySectionStatus } from "./dashboard/dashboardModel";
import StudyOverviewHeader from "./dashboard/StudyOverviewHeader";
import StudyCoverage from "./dashboard/StudyCoverage";
import StudyTabs from "./dashboard/StudyTabs";
import StudyPaperProgress from "./dashboard/StudyPaperProgress";
import useTopicAverages from "./dashboard/useTopicAverages";
import useResetTopicProgress from "./quiz/useResetTopicProgress";
import ResetTopicProgressDialog from "./quiz/ResetTopicProgressDialog";
import { PlanPrompt } from "./dashboard/StudyAreas";
import DashboardReading from "./dashboard/DashboardReading";
import DashboardMocks from "./dashboard/DashboardMocks";
import { canUseMockReview } from "../pages/mockTests/mockReviewAccess";
import PyqArea from "./dashboard/PyqArea";
import useDashboardPyqPapers from "./dashboard/useDashboardPyqPapers";
import useDashboardPyqScores from "./dashboard/useDashboardPyqScores";

const studyAreas = [
  { ...studyPapers[0], Icon: FiBookOpen },
  { ...studyPapers[1], Icon: FiLayers },
  { id: "pyq", label: "PYQs", Icon: FiFileText },
  { id: "mock", label: "Mock Tests", Icon: FiClock },
  { id: "reading", label: "Current Affairs", Icon: FiList },
];

export default function Dashboard({ access, username, userId, refreshAccess, fetchUserStats, userStats: stats, userStatsStatus, studySummary }) {
  const userStats = useMemo(() => groupStudyStats(stats), [stats]);
  const [selection, setSelection] = useState(null);
  const { state, pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const scoresBookmark = hash === pyqScoresHash;
  const studyReturn = state?.studyReturn;
  const returnPaper = studyPapers.find(paper => paper.id === studyReturn?.paper);
  const [checking, setChecking] = useState(false);
  const [accessMessage, setAccessMessage] = useState("");
  const features = dashboardFeatures(access);
  const hasQuiz = features.includes("topic-quizzes");
  const hasPyqs = features.includes("pyqs");
  const hasReading = features.includes("current-affairs");
  const checkingAccess = ["resolving", "guest"].includes(access.tier);
  const activeTrial = access.tier === "trial_active" ? access.trialExpiresAt : null;
  const expired = ["paid_expired", "trial_expired"].includes(access.tier);
  const payment = access.subscription?.payment;
  const offersTrial = access.tier === "trial_not_started" && !payment;
  const shortName = (access.profile?.name || username || "").trim().split(/\s+/)[0];
  const legacyTopicStats = studySummary?.legacyTopicStats === true;
  const defaultArea = hasQuiz || legacyTopicStats ? returnPaper?.id || "paperI" : checkingAccess ? "paperI" : hasPyqs || expired ? "pyq" : "mock";
  const selected = scoresBookmark ? "pyq" : selection || (state?.dashboardPyqs ? "pyq" : defaultArea);
  const paper = studyPapers.find(item => item.id === selected);
  const averages = useTopicAverages(hasQuiz ? userId : null, Boolean(paper));
  const pyqPapers = useDashboardPyqPapers(userId, hasPyqs, selected === "pyq");
  const pyqScores = useDashboardPyqScores(userId, selected === "pyq");
  const summaries = Object.fromEntries(studyPapers.map(({ id }) => [id, paperSummary(userStats[id])]));
  const sectionStatus = section => studySectionStatus(userStatsStatus, studySummary, section);
  const topicStatus = sectionStatus("topicStats");
  const resumeTopic = useMemo(() => {
    if (!hasQuiz || topicStatus !== "ready" || !userId) return null;
    return latestTopicQuiz(userId, studyPapers.flatMap(({ id }) => userStats[id]));
  }, [hasQuiz, topicStatus, userId, userStats]);
  const progressReset = useResetTopicProgress(hasQuiz ? userId : null, topicStatus, fetchUserStats);
  const showTopicProgress = hasQuiz || (legacyTopicStats && topicStatus === "ready");
  const countsOnly = legacyTopicStats && studyPapers.some(({ id }) =>
    userStats[id].some(topic => topic.questionCount == null));

  useEffect(() => {
    if (!checkingAccess && userId) fetchUserStats();
  }, [checkingAccess, fetchUserStats, userId, hasQuiz, hasPyqs]);

  function selectStudyArea(next) {
    if (next === selected) return;
    setSelection(next);
    if (next === "pyq" || state?.dashboardPyqs || scoresBookmark) {
      navigate({ pathname, search, hash: scoresBookmark ? "" : hash }, {
        replace: true, state: { ...state, dashboardPyqs: next === "pyq" },
      });
    }
  }

  async function checkAccess() {
    setChecking(true);
    setAccessMessage("");
    try {
      const result = await refreshAccess(true);
      setAccessMessage(result ? "Access status checked." : "Could not check access. Try again.");
    } catch {
      setAccessMessage("Could not check access. Try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-w-0 space-y-5 pb-2 text-us27-ink sm:space-y-7">
      <StudyOverviewHeader name={shortName} status={memberStatus(access)} trialEndsAt={activeTrial} resumeTopic={resumeTopic} />

      {payment && <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-lg bg-amber-50 px-3">
        <h2 className="py-2 text-sm font-semibold text-amber-950">{paymentLabels[payment] || "Payment status"}</h2>
        <HomeLink to="/subscribe" variant="text" className="!px-0">View payment status</HomeLink>
      </div>}
      {access.tier === "unknown" && <div className="flex flex-wrap items-center gap-x-3">
        <HomeButton variant="text" onClick={checkAccess} disabled={checking}>
          {checking ? "Checking access…" : "Check study access"}
        </HomeButton>
        {accessMessage && <p className="text-sm text-us27-muted" role="status">{accessMessage}</p>}
      </div>}
      {showTopicProgress && <StudyCoverage summaries={summaries} status={topicStatus} onRetry={fetchUserStats} countsOnly={countsOnly} />}

      <StudyTabs items={studyAreas} active={selected} onChange={selectStudyArea}>
        {paper && (showTopicProgress ? <StudyPaperProgress userId={userId} topics={userStats[paper.id]} status={topicStatus}
          canPractice={hasQuiz} legacy={legacyTopicStats} averages={averages} progressReset={progressReset}
          studyReturn={!selection && paper.id === returnPaper?.id ? studyReturn : null} /> : <div className="space-y-2">
            {checkingAccess ? <p role="status" className="text-sm text-us27-muted">Checking study access…</p> :
              <PlanPrompt>Topic-wise quizzes are included with Complete Preparation and approved trials.</PlanPrompt>}
          </div>)}
        {selected === "pyq" && <PyqArea hasAccess={hasPyqs} checkingAccess={checkingAccess}
          savedSummary={studySummary?.pyq} availability={pyqPapers} scoreHistory={pyqScores} scoresBookmark={scoresBookmark} />}
        {selected === "mock" && <DashboardMocks canReview={canUseMockReview(access)} />}
        {selected === "reading" && <DashboardReading userId={userId} hasAccess={hasReading} checkingAccess={checkingAccess} />}
      </StudyTabs>
      {progressReset.topicToReset && (
        <ResetTopicProgressDialog topicTitle={progressReset.topicToReset.title}
          onCancel={progressReset.cancelReset} onConfirm={progressReset.confirmReset} />
      )}

      {offersTrial && <details className="rounded-xl bg-slate-50 px-3 py-1 sm:px-4">
        <summary className={"flex min-h-11 cursor-pointer items-center gap-2 rounded-md text-sm font-semibold text-us27-brand " + focus}>
          <FiCalendar aria-hidden="true" className="shrink-0" /> Request a 24-hour trial
        </summary>
        <TrialApprovalNotice compact requestStatus={access.trialRequestStatus} />
      </details>}
    </div>
  );
}

Dashboard.propTypes = {
  access: PropTypes.object.isRequired, username: PropTypes.string, userId: PropTypes.string,
  refreshAccess: PropTypes.func.isRequired, fetchUserStats: PropTypes.func.isRequired,
  userStats: PropTypes.object.isRequired, userStatsStatus: PropTypes.string.isRequired, studySummary: PropTypes.object,
};
