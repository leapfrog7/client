import PropTypes from "prop-types";
import { FiArrowRight, FiChevronDown } from "react-icons/fi";
import { HomeButton } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";
import QuizAccuracyBar from "./QuizAccuracyBar";
import QuizScoreTrend from "./QuizScoreTrend";
import { calendarQuizRange, quizAccuracy, quizAnalyticsRanges, quizScoreDay, quizScoreNumber, recentQuizAnalytics } from "./quizAnalyticsRanges";

const displayPercent = value => value === null ? "—" : quizScoreNumber.format(value) + "%";
const quizCount = count => count === 1 ? "1 quiz" : quizScoreNumber.format(count) + " quizzes";

export default function TopicQuizAnalytics({ range, onRangeChange, page, coverage, onOpenHistory, onOpenPoint, onOpenPractice }) {
  const { data, loading, error, retry } = page;
  const analytics = range.recent && Array.isArray(data?.items) ? recentQuizAnalytics(data.items, range.recent) : data;
  const valid = analytics?.summary && analytics?.trend;
  const hasScores = !loading && !error && valid && analytics.summary.count > 0;

  return (
    <section aria-labelledby="topic-quiz-analytics" className="min-w-0 space-y-3 text-us27-ink sm:space-y-4">
      <h2 id="topic-quiz-analytics" className="sr-only">Topic analytics</h2>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <label className="relative min-w-0 max-w-full">
          <span className="sr-only">Range</span>
          <select value={range.id} onChange={event => onRangeChange(event.target.value)}
            className={"block min-h-11 min-w-0 max-w-full appearance-none rounded-md border border-us27-line bg-white py-1.5 pl-2.5 pr-7 text-sm font-medium text-us27-brand hover:bg-slate-50 " + focus}>
            {quizAnalyticsRanges.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select>
          <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-us27-muted" aria-hidden="true" />
        </label>
        {hasScores && (
          <HomeButton variant="secondary" className="!gap-1.5 !px-2.5 !text-sm !font-medium" onClick={onOpenHistory}>
            View quizzes <FiArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </HomeButton>
        )}
      </div>
      {loading ? (
        <p role="status" className="text-sm text-us27-muted">Loading topic analytics…</p>
      ) : error || !valid ? (
        <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
          <p role="status" className="text-sm text-us27-muted">Couldn’t load topic analytics.</p>
          <HomeButton variant="text" onClick={retry}>Retry</HomeButton>
        </div>
      ) : analytics.summary.count === 0 ? (
        <div className="space-y-2 rounded-xl bg-slate-50 p-3 sm:p-4">
          {coverage && <dl><CoverageMetric coverage={coverage} /></dl>}
          <p className="font-semibold">{analytics.bounds ? "No quizzes in this range" : "No quiz scores yet"}</p>
          <p className="text-sm text-us27-muted">
            {analytics.bounds ? "Choose All time to see earlier quizzes, or start practising." : "Submit a quiz in this topic to see your accuracy and scores."}
          </p>
          <div className="flex flex-wrap gap-2">
            <HomeButton variant="text" onClick={onOpenPractice}>Go to practice</HomeButton>
            {analytics.bounds && <HomeButton variant="text" onClick={() => onRangeChange("all")}>View all time</HomeButton>}
          </div>
        </div>
      ) : (
        <>
          <ScoreOverview summary={analytics.summary} bounds={analytics.bounds} coverage={coverage} />
          <ScoreComparison comparison={analytics.comparison} individual={!!range.recent} allTime={range.id === "all"} />
          <QuizScoreTrend trend={analytics.trend} onOpenPoint={onOpenPoint} />
        </>
      )}
    </section>
  );
}

function ScoreOverview({ summary, bounds, coverage }) {
  const { latest, best, count, correct, questions } = summary;
  const accuracy = quizAccuracy(summary);

  return (
    <div className="min-w-0 rounded-lg bg-slate-50">
      <div className="flex min-w-0 flex-wrap gap-x-2 gap-y-0.5 px-3 pt-2.5 text-xs leading-snug text-us27-muted sm:px-4">
        <p>{count === 1 ? "1 submitted quiz" : quizScoreNumber.format(count) + " submitted quizzes"}</p>
        {bounds && <p className="[overflow-wrap:anywhere]">{calendarQuizRange(bounds)} IST</p>}
      </div>
      <dl className="grid min-w-0 grid-cols-2 sm:grid-cols-[1.2fr_1.2fr_1fr_1fr]">
        <div className="min-w-0 px-3 py-2 sm:px-4">
          <dt className="text-xs font-medium text-us27-muted">Accuracy</dt>
          <dd className="mt-0.5">
            <div className="mb-1.5 space-y-0.5">
              <p className="text-xl font-semibold leading-tight tabular-nums text-us27-brand sm:text-2xl">
                {displayPercent(accuracy)}
              </p>
              <p className="text-xs text-us27-muted">
                {quizScoreNumber.format(correct)} of {quizScoreNumber.format(questions)} correct
              </p>
            </div>
            {accuracy !== null && <QuizAccuracyBar value={accuracy} />}
          </dd>
        </div>
        <CoverageMetric coverage={coverage} />
        <ScoreMetric label="Latest score" value={displayPercent(latest?.scorePercent ?? null)}
          detail={latest ? quizScoreDay.format(new Date(latest.submittedAt)) : undefined} />
        <ScoreMetric label="Best score" value={displayPercent(best)} />
      </dl>
      <p className="border-t border-us27-line/70 px-3 py-2 text-xs leading-snug text-us27-muted sm:px-4">
        Accuracy includes unanswered questions. Coverage spans the full bank.
      </p>
    </div>
  );
}

function CoverageMetric({ coverage }) {
  const detail = coverage?.total === 0 ? "No questions in the bank"
    : coverage?.total == null ? (coverage ? quizScoreNumber.format(coverage.attempted) + " questions logged" : "")
      : quizScoreNumber.format(Math.min(coverage.attempted, coverage.total)) + " of " +
        quizScoreNumber.format(coverage.total) + " questions";
  return (
    <div className="min-w-0 px-3 py-2 [overflow-wrap:anywhere] sm:border-l sm:border-us27-line/70 sm:px-4">
      <dt className="text-xs font-medium text-us27-muted">Bank coverage</dt>
      <dd className="mt-0.5 space-y-0.5">
        <p className="text-xl font-semibold leading-tight tabular-nums text-us27-brand sm:text-2xl">
          {displayPercent(coverage?.percent ?? null)}
        </p>
        {detail && <p className="text-xs text-us27-muted">{detail}</p>}
      </dd>
    </div>
  );
}

function ScoreComparison({ comparison, individual, allTime }) {
  const current = comparison?.current;
  const previous = comparison?.previous;
  const latestAccuracy = current ? quizAccuracy(current) : null;
  const earlierAccuracy = previous ? quizAccuracy(previous) : null;
  const delta = latestAccuracy === null || earlierAccuracy === null ? null : Math.round((latestAccuracy - earlierAccuracy) * 10) / 10;
  const direction = delta > 0 ? "Up " : "Down ";
  const change = delta === null ? null : delta === 0 ? "No change" : direction + quizScoreNumber.format(Math.abs(delta));

  return (
    <section aria-labelledby="topic-quiz-comparison" className="min-w-0 border-t border-us27-line pt-2.5 sm:pt-3">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <h3 id="topic-quiz-comparison" className="text-sm font-semibold text-us27-brand sm:text-base">Accuracy comparison</h3>
        {change && <p className="text-xs font-medium text-us27-muted">
          {change}{delta !== 0 && <><span aria-hidden="true"> pts</span><span className="sr-only"> percentage points</span></>}
        </p>}
      </div>
      {comparison ? (
        <dl className="mt-1 grid min-w-0 divide-y divide-us27-line text-sm sm:mt-2 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <ComparisonPeriod label={previous.label || (allTime ? "Earlier month" : "Preceding period")} period={previous}
            accuracy={earlierAccuracy} month={allTime} />
          <ComparisonPeriod label={current.label || (allTime ? "Latest month" : "Selected period")} period={current}
            accuracy={latestAccuracy} month={allTime} />
        </dl>
      ) : (
        <p className="mt-1 text-xs leading-snug text-us27-muted sm:text-sm">
          {individual ? "Submit at least two quizzes in this range to compare scores." : "Submit quizzes in two months to see a comparison."}
        </p>
      )}
    </section>
  );
}

function ComparisonPeriod({ label, period, accuracy, month }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-0.5 py-1.5 [overflow-wrap:anywhere] sm:px-3 sm:first:pl-0">
      <dt className="min-w-0">
        <p className="font-medium leading-snug text-us27-ink">{label}</p>
        {period.from && <p className="text-xs text-us27-muted">{calendarQuizRange(period, month ? "month" : "date")}</p>}
      </dt>
      <dd className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
        <p className="font-semibold tabular-nums text-us27-brand">{displayPercent(accuracy)}</p>
        <p className="text-xs text-us27-muted">{period.count ? quizCount(period.count) : "No quizzes"}</p>
      </dd>
    </div>
  );
}

function ScoreMetric({ label, value, detail }) {
  return (
    <div className="min-w-0 border-t border-us27-line/70 px-3 py-2 [overflow-wrap:anywhere] sm:border-l sm:border-t-0 sm:px-4">
      <dt className="text-xs font-medium text-us27-muted">{label}</dt>
      <dd className="mt-0.5">
        <p className="text-base font-semibold leading-tight tabular-nums text-us27-brand sm:text-xl">{value}</p>
        {detail && <p className="mt-0.5 text-xs text-us27-muted">{detail}</p>}
      </dd>
    </div>
  );
}

TopicQuizAnalytics.propTypes = {
  range: PropTypes.shape({ id: PropTypes.string.isRequired, recent: PropTypes.number }).isRequired,
  page: PropTypes.shape({
    data: PropTypes.object,
    loading: PropTypes.bool.isRequired,
    error: PropTypes.bool.isRequired,
    retry: PropTypes.func.isRequired,
  }).isRequired,
  onRangeChange: PropTypes.func.isRequired,
  coverage: PropTypes.object,
  onOpenHistory: PropTypes.func.isRequired,
  onOpenPoint: PropTypes.func.isRequired,
  onOpenPractice: PropTypes.func.isRequired,
};
ScoreOverview.propTypes = { summary: PropTypes.object.isRequired, bounds: PropTypes.object, coverage: PropTypes.object };
CoverageMetric.propTypes = {
  coverage: PropTypes.shape({ attempted: PropTypes.number, total: PropTypes.number, percent: PropTypes.number }),
};
ScoreComparison.propTypes = { comparison: PropTypes.object, individual: PropTypes.bool.isRequired, allTime: PropTypes.bool.isRequired };
ComparisonPeriod.propTypes = { label: PropTypes.string.isRequired, period: PropTypes.object.isRequired, accuracy: PropTypes.number, month: PropTypes.bool.isRequired };
ScoreMetric.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string.isRequired, detail: PropTypes.string };
