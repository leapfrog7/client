import { useId } from "react";
import PropTypes from "prop-types";
import { FiArrowLeft, FiBookOpen, FiChevronDown, FiFlag, FiRotateCcw } from "react-icons/fi";
import { HomeButton } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";

const filterClass = "inline-flex min-h-[44px] shrink-0 flex-1 items-center justify-center gap-x-1.5 rounded-md px-2.5 py-1.5 text-sm font-semibold ";

function ScoreSummary({ finalScore, total, needsReview, serverResult, serverComparison }) {
  const score = serverResult?.percent ?? Math.round((finalScore / (total || 1)) * 100);
  const previous = serverComparison?.avgBefore;
  const delta = Number(serverComparison?.deltaFromAvgBefore || 0);
  const deltaLabel = (delta > 0 ? "+" : "") + delta.toFixed(1);
  const attempts = serverComparison?.attemptsBefore ?? 0;

  return (
    <header className="min-w-0 rounded-2xl bg-us27-brand px-4 py-3.5 text-white sm:px-6 sm:py-5">
      <h2 id="topic-quiz-results-heading" tabIndex={-1}
        className="scroll-mt-24 text-xl font-bold tracking-tight focus:outline-none sm:text-2xl">
        Quiz Results
      </h2>
      <dl className="mt-3 flex min-w-0 flex-wrap items-end gap-x-7 gap-y-2 sm:gap-x-12">
        <div className="min-w-0">
          <dt className="text-sm font-medium text-white/85">This attempt</dt>
          <dd className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="text-2xl font-bold leading-tight text-us27-accent tabular-nums sm:text-3xl">{score}%</span>
            <span className="text-sm leading-snug text-white/90 tabular-nums">
              {serverResult?.correct ?? finalScore} of {serverResult?.total ?? total} correct
            </span>
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm font-medium text-white/85">Wrong or unanswered</dt>
          <dd className="text-xl font-semibold leading-tight tabular-nums">{needsReview}</dd>
        </div>
      </dl>
      {serverResult && (
        <div className="mt-3 border-t border-white/20 pt-2.5 text-sm leading-snug text-white/90 sm:mt-4 sm:pt-3">
          {previous == null ? <p>Your average will appear after your next attempt.</p> : (
            <dl className="flex flex-wrap gap-x-6 gap-y-1.5">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt>Previous average</dt>
                <dd className="font-semibold text-white tabular-nums">
                  {Number(previous).toFixed(1)}%
                  <span className="ml-1 font-normal text-white/80">({attempts} {attempts === 1 ? "attempt" : "attempts"})</span>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt>Change from average</dt>
                <dd className="font-semibold text-white tabular-nums">{deltaLabel}<span aria-hidden="true"> pp</span><span className="sr-only"> percentage points</span></dd>
              </div>
            </dl>
          )}
        </div>
      )}
    </header>
  );
}

function ReviewQuestion({ item, expanded, onToggleExplanation, onReviewQuestion }) {
  const explanationId = useId();
  const { question, index, answer, correct, isFlagged } = item;
  const verdict = correct ? "Correct" : answer ? "Incorrect" : "Unanswered";
  const verdictClass = correct ? "bg-emerald-50 text-emerald-800" : answer ? "bg-rose-50 text-rose-800" : "bg-slate-100 text-slate-700";

  return (
    <li className="min-w-0 rounded-xl border border-us27-line bg-white px-3.5 py-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
        <span className="text-us27-muted">Question {index + 1}</span>
        <span className={"rounded-md px-1.5 py-0.5 " + verdictClass}>{verdict}</span>
        {isFlagged && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-amber-900">
            <FiFlag aria-hidden="true" className="h-3 w-3 shrink-0" /> Flagged
          </span>
        )}
      </div>
      <p className="study-copy mt-2 whitespace-pre-line text-sm font-semibold leading-relaxed text-us27-ink [overflow-wrap:anywhere] sm:text-base">
        {question.questionText}
      </p>
      <dl className="mt-3 grid min-w-0 gap-2 sm:grid-cols-2">
        <div className="min-w-0 rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-xs font-medium text-us27-muted">Your answer</dt>
          <dd className="study-copy mt-0.5 whitespace-pre-line text-sm font-semibold leading-snug text-us27-ink [overflow-wrap:anywhere]">
            {answer || "Unanswered"}
          </dd>
        </div>
        <div className="min-w-0 rounded-lg bg-emerald-50 px-3 py-2">
          <dt className="text-xs font-medium text-emerald-800">Correct answer</dt>
          <dd className="study-copy mt-0.5 whitespace-pre-line text-sm font-semibold leading-snug text-emerald-900 [overflow-wrap:anywhere]">
            {question.correctAnswer}
          </dd>
        </div>
      </dl>
      <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2">
        <HomeButton variant="text" onClick={() => onToggleExplanation(index)}
          aria-expanded={expanded} aria-controls={explanationId}>
          {expanded ? "Hide explanation" : "Show explanation"}
          <FiChevronDown aria-hidden="true" className={"h-4 w-4 shrink-0 " + (expanded ? "rotate-180" : "")} />
        </HomeButton>
        <HomeButton variant="text" onClick={() => onReviewQuestion(index)}>Review this question</HomeButton>
      </div>
      <div id={explanationId} hidden={!expanded} className="mt-1 rounded-lg bg-indigo-50 px-3 py-2.5">
        {expanded && (
          <p className="study-copy whitespace-pre-line text-sm leading-relaxed text-us27-ink [overflow-wrap:anywhere]">
            {question.explanation || "No explanation available."}
          </p>
        )}
      </div>
    </li>
  );
}

export default function QuizResults({
  quizData,
  selectedAnswers,
  finalScore,
  serverResult,
  serverComparison,
  filterView,
  setFilterView,
  flagged,
  showExplanation,
  onToggleExplanation,
  onReviewQuestion,
  onReviewAgain,
  onTakeAnotherQuiz,
  onBackToStudy,
  onOpenHistory,
}) {
  const items = quizData.map((question, index) => ({
    question,
    index,
    answer: selectedAnswers[index],
    correct: selectedAnswers[index] === question.correctAnswer,
    isFlagged: flagged.has(String(question._id)),
  }));
  const needsReview = items.filter(item => !item.correct);
  const marked = items.filter(item => item.isFlagged);
  const filters = [
    { key: "all", label: "All", items, empty: "No questions to review." },
    { key: "wrong", label: "Needs review", items: needsReview, empty: "No wrong or unanswered questions." },
    { key: "flagged", label: "Flagged", items: marked, empty: "No flagged questions." },
  ];
  const active = filters.find(filter => filter.key === filterView) ?? filters[0];

  return (
    <section aria-labelledby="topic-quiz-results-heading" className="min-w-0 space-y-4 sm:space-y-5">
      <ScoreSummary finalScore={finalScore} total={quizData.length} needsReview={needsReview.length}
        serverResult={serverResult} serverComparison={serverComparison} />

      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <HomeButton variant="primary" onClick={onTakeAnotherQuiz}>
          <FiRotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" /> Take another quiz
        </HomeButton>
        <HomeButton onClick={onReviewAgain}>
          <FiBookOpen className="h-4 w-4 shrink-0" aria-hidden="true" /> Review again
        </HomeButton>
        {onOpenHistory && <HomeButton variant="text" onClick={onOpenHistory}>Quiz history</HomeButton>}
        {onBackToStudy && (
          <HomeButton variant="text" onClick={onBackToStudy}>
            <FiArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" /> Back to study
          </HomeButton>
        )}
      </div>

      <section aria-label="Review answers" className="min-w-0">
        <h3 className="text-base font-bold text-us27-brand sm:text-lg">Review answers</h3>
        <div role="group" aria-label="Answer filters"
          className="mt-2 flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain rounded-lg bg-slate-100 p-1">
          {filters.map(filter => {
            const selected = active.key === filter.key;
            return (
              <button type="button" key={filter.key} aria-pressed={selected} onClick={() => setFilterView(filter.key)}
                className={filterClass + focus + (selected ? " bg-us27-brand text-white" : " text-us27-brand hover:bg-white")}>
                {filter.label} <span className="tabular-nums">({filter.items.length})</span>
              </button>
            );
          })}
        </div>
        {active.items.length ? (
          <ol className="mt-2.5 min-w-0 space-y-2.5 sm:space-y-3">
            {active.items.map(item => (
              <ReviewQuestion key={String(item.question._id)} item={item} expanded={!!showExplanation[item.index]}
                onToggleExplanation={onToggleExplanation} onReviewQuestion={onReviewQuestion} />
            ))}
          </ol>
        ) : <p role="status" className="px-2 py-5 text-sm text-us27-muted">{active.empty}</p>}
      </section>
    </section>
  );
}

ScoreSummary.propTypes = {
  finalScore: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  needsReview: PropTypes.number.isRequired,
  serverResult: PropTypes.object,
  serverComparison: PropTypes.object,
};

ReviewQuestion.propTypes = {
  item: PropTypes.shape({
    question: PropTypes.shape({ questionText: PropTypes.string, correctAnswer: PropTypes.string, explanation: PropTypes.string }).isRequired,
    index: PropTypes.number.isRequired,
    answer: PropTypes.string,
    correct: PropTypes.bool.isRequired,
    isFlagged: PropTypes.bool.isRequired,
  }).isRequired,
  expanded: PropTypes.bool.isRequired,
  onToggleExplanation: PropTypes.func.isRequired,
  onReviewQuestion: PropTypes.func.isRequired,
};

QuizResults.propTypes = {
  quizData: PropTypes.array.isRequired,
  selectedAnswers: PropTypes.object.isRequired,
  finalScore: PropTypes.number.isRequired,
  serverResult: PropTypes.object,
  serverComparison: PropTypes.object,
  filterView: PropTypes.string.isRequired,
  setFilterView: PropTypes.func.isRequired,
  flagged: PropTypes.instanceOf(Set).isRequired,
  showExplanation: PropTypes.object.isRequired,
  onToggleExplanation: PropTypes.func.isRequired,
  onReviewQuestion: PropTypes.func.isRequired,
  onReviewAgain: PropTypes.func.isRequired,
  onTakeAnotherQuiz: PropTypes.func.isRequired,
  onBackToStudy: PropTypes.func,
  onOpenHistory: PropTypes.func,
};
