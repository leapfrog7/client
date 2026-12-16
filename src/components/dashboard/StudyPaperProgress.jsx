import { useEffect, useId, useRef, useState } from "react";
import { BookOpen, ClipboardPenLine } from "lucide-react";
import PropTypes from "prop-types";
import { navItems } from "../../data/menuItems";
import { HomeButton, HomeLink } from "../homepage/HomeControls";
import QuizAccuracyBar from "../quiz/QuizAccuracyBar";
import { coveragePercent, formatPercent, questionCoverage, topicQuizAction } from "./dashboardModel";
import StudyTopicOptions from "./StudyTopicOptions";
import TopicQuizHistory from "./TopicQuizHistory";
import QuizHistoryDisclosure from "./QuizHistoryDisclosure";
import useRetainedHistory from "./useRetainedHistory";

const stages = [
  { min: 100, label: "Complete", dot: "bg-emerald-600", text: "text-emerald-800" },
  { min: 75, label: "Nearly complete", dot: "bg-teal-600", text: "text-teal-800" },
  { min: 50, label: "Halfway or more", dot: "bg-blue-600", text: "text-blue-800" },
  { min: 25, label: "In progress", dot: "bg-us27-brand/70", text: "text-us27-brand" },
  { min: Number.MIN_VALUE, label: "Started", dot: "bg-amber-600", text: "text-amber-800" },
  { min: 0, label: "Not started", dot: "bg-slate-400", text: "text-us27-muted" },
];

const topicIcons = new Map(navItems
  .filter(item => item.id === "paper-i" || item.id === "paper-ii")
  .flatMap(paper => paper.submenu)
  .flatMap(topic => topic.submenu ?? [topic])
  .map(({ path, icon }) => [path, icon]));

export default function StudyPaperProgress({
  userId, topics, status, studyReturn, canPractice = true, legacy = false, averages, progressReset,
}) {
  const [historySelection, setHistorySelection] = useState(undefined);
  const isReady = status === "ready";
  const returnTopic = isReady ? topics.find(topic => topic.topicId === studyReturn?.topicId)?.topicId : null;
  const historyTopic = historySelection === undefined ? (studyReturn?.openHistory ? returnTopic : null) : historySelection;
  const scores = averages.data;

  function toggleHistory(topicId) {
    setHistorySelection(historyTopic === topicId ? null : topicId);
  }

  return (
    <>
      {canPractice && scores === null && (
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-us27-muted">
          <p role="status">Couldn’t load average quiz scores.</p>
          <HomeButton className="!px-3 !text-sm" onClick={averages.onRetry}>Retry scores</HomeButton>
        </div>
      )}
      <ul className="min-w-0 divide-y divide-us27-line rounded-xl border border-us27-line bg-white">
        {topics.map(topic => (
          <TopicRow key={topic.topicId || topic.path} topic={topic} userId={userId} ready={isReady}
            canPractice={canPractice} canReadHistory={canPractice && !legacy} progressReset={progressReset}
            average={scores?.[String(topic.topicId)]} scoresPending={scores === undefined} scoresUnavailable={scores === null}
            focusOnReturn={!!returnTopic && returnTopic === topic.topicId}
            historyOpen={!!topic.topicId && historyTopic === topic.topicId} onToggleHistory={toggleHistory} />
        ))}
      </ul>
    </>
  );
}

function TopicScore({ average, pending, unavailable }) {
  const hasScore = Number.isFinite(average?.avgPercent);

  return (
    <div className="col-span-full min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-xs font-semibold text-us27-muted sm:text-sm">Average quiz score</p>
        {hasScore && (
          <p className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
            <strong className="text-base leading-none text-us27-brand">{average.avgPercent}%</strong>
            <span className="text-xs text-us27-muted sm:text-sm">{average.attempts} {average.attempts === 1 ? "quiz" : "quizzes"}</span>
          </p>
        )}
      </div>
      {hasScore ? (
        <div className="mt-2"><QuizAccuracyBar value={average.avgPercent} tone="brand" /></div>
      ) : (
        <p className="mt-1.5 text-xs text-us27-muted sm:text-sm">
          {pending ? "Loading score…" : unavailable ? "Score unavailable" : "No quizzes submitted yet"}
        </p>
      )}
    </div>
  );
}

function TopicRow({
  topic, userId, ready, historyOpen, onToggleHistory, focusOnReturn, canPractice, canReadHistory,
  average, scoresPending, scoresUnavailable, progressReset,
}) {
  const historyId = useId();
  const showHistory = Boolean(canReadHistory && historyOpen);
  const keepHistory = useRetainedHistory(showHistory);
  const titleRef = useRef(null);
  const optionsRef = useRef(null);
  const returned = useRef(false);
  useEffect(() => {
    if (!focusOnReturn || returned.current) return;
    const target = historyOpen ? optionsRef.current : titleRef.current;
    if (!target) return;
    returned.current = true;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [focusOnReturn, historyOpen]);

  const { attempted, total, reportedPercent } = questionCoverage(topic);
  const percent = ready ? (total === null ? reportedPercent : coveragePercent({ attempted, total })) : null;
  const stage = percent === null ? null : stages.find(item => percent >= item.min);
  const empty = ready && total === 0;
  const quizAction = canPractice && !empty ? topicQuizAction(userId, topic) : null;
  const canSeeHistory = canReadHistory && topic.topicId;
  const TopicIcon = topicIcons.get(topic.path) || BookOpen;
  const resettable = Boolean(canPractice && userId && topic.topicId);
  const resetBusy = progressReset.pendingTopicId === String(topic.topicId);
  const resetNotice = progressReset.notice?.topicId === String(topic.topicId) ? progressReset.notice.text : "";

  return (
    <li className="min-w-0">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-[12px] gap-y-3 px-[14px] py-4 sm:px-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_auto_auto] lg:items-center lg:gap-x-4 lg:py-5 xl:gap-x-6">
        <div className="col-start-1 row-start-1 min-w-0">
          <div className="flex min-w-0 items-start gap-[10px] sm:gap-3.5">
            <span className="grid size-[36px] shrink-0 place-items-center rounded-lg bg-yellow-100 text-us27-brand">
              <TopicIcon size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h2 ref={titleRef} tabIndex={-1} className={"min-w-0 scroll-mt-24 text-base font-semibold leading-snug [overflow-wrap:anywhere] sm:text-lg " +
                  (empty ? "text-us27-muted" : "text-us27-brand")}>{topic.title}</h2>
                {stage && (
                  <span className={"inline-flex min-w-0 items-center gap-1.5 text-xs font-medium sm:text-sm " + stage.text}>
                    <span aria-hidden="true" className={"size-1.5 shrink-0 rounded-full " + stage.dot} />
                    {stage.label}
                  </span>
                )}
              </div>
              {empty && <p className="mt-1.5 text-xs text-us27-muted sm:text-sm">No questions yet</p>}
              {stage && (
                <p className="mt-1.5 text-xs tabular-nums text-us27-muted sm:text-sm">
                  {attempted.toLocaleString("en-IN")}{total !== null && " of " + total.toLocaleString("en-IN")} attempted
                  {" · " + formatPercent(percent) + " covered"}
                </p>
              )}
            </div>
          </div>
        </div>

        {canPractice && topic.topicId && <TopicScore average={average} pending={scoresPending} unavailable={scoresUnavailable} />}

        {quizAction && (
          <HomeLink to={topic.path} variant="primary"
            className="col-span-full w-32 justify-self-start !px-3 !text-sm !no-underline lg:col-span-1 lg:col-start-3 lg:row-start-1">
            <ClipboardPenLine className="size-4 shrink-0" aria-hidden="true" />
            <span>{quizAction}<span className="sr-only"> for {topic.title}</span></span>
          </HomeLink>
        )}
        {(canSeeHistory || resettable) && (
          <StudyTopicOptions ref={optionsRef} title={topic.title} historyId={historyId} historyOpen={showHistory}
            onHistory={canSeeHistory ? () => onToggleHistory(topic.topicId) : undefined}
            onReset={resettable ? () => progressReset.requestReset(topic) : undefined}
            resetBusy={resetBusy} resetDisabled={!ready || Boolean(progressReset.pendingTopicId)} />
        )}
        {resettable && (
          <div role="status" className={resetBusy || resetNotice ? "col-span-full text-sm text-us27-muted" : "sr-only"}>
            {resetBusy ? "Resetting progress…" : resetNotice}
          </div>
        )}
      </div>
      <QuizHistoryDisclosure id={historyId} open={showHistory}>
        {canReadHistory && keepHistory && (
          <div className="pb-2 sm:px-2 lg:px-5">
            <TopicQuizHistory topicId={topic.topicId} userId={userId} headingAs="h3" />
          </div>
        )}
      </QuizHistoryDisclosure>
    </li>
  );
}

const averageShape = PropTypes.shape({ avgPercent: PropTypes.number, attempts: PropTypes.number });
const resetShape = PropTypes.shape({
  requestReset: PropTypes.func.isRequired, pendingTopicId: PropTypes.string,
  notice: PropTypes.shape({ topicId: PropTypes.string, text: PropTypes.string }),
});
TopicScore.propTypes = {
  average: averageShape, pending: PropTypes.bool.isRequired, unavailable: PropTypes.bool.isRequired,
};
TopicRow.propTypes = {
  topic: PropTypes.object.isRequired, userId: PropTypes.string, ready: PropTypes.bool.isRequired,
  focusOnReturn: PropTypes.bool.isRequired, canPractice: PropTypes.bool.isRequired, canReadHistory: PropTypes.bool.isRequired,
  historyOpen: PropTypes.bool.isRequired, onToggleHistory: PropTypes.func.isRequired,
  average: averageShape, scoresPending: PropTypes.bool.isRequired, scoresUnavailable: PropTypes.bool.isRequired,
  progressReset: resetShape.isRequired,
};
StudyPaperProgress.propTypes = {
  userId: PropTypes.string, topics: PropTypes.array.isRequired, status: PropTypes.string.isRequired, studyReturn: PropTypes.object,
  canPractice: PropTypes.bool, legacy: PropTypes.bool, progressReset: resetShape.isRequired,
  averages: PropTypes.shape({ data: PropTypes.object, onRetry: PropTypes.func.isRequired }).isRequired,
};
