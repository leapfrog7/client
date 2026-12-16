import PropTypes from "prop-types";
import { FiChevronRight } from "react-icons/fi";
import { focus } from "../homepage/ui";
import QuizAccuracyBar from "./QuizAccuracyBar";
import { calendarQuizRange, quizAccuracy, quizScoreDay, quizScoreNumber, quizScoreTime } from "./quizAnalyticsRanges";

const titles = { quiz: "Score trend", week: "Weekly accuracy", month: "Monthly accuracy", months: "Accuracy by period" };
const rowClass = "grid w-full min-w-0 grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_3.75rem] items-center gap-x-2 py-1.5 text-left sm:grid-cols-[10rem_minmax(0,1fr)_5.5rem] sm:gap-x-4";

export default function QuizScoreTrend({ trend, onOpenPoint }) {
  const individual = trend.unit === "quiz";
  return (
    <section aria-labelledby="topic-quiz-score-trend" className="min-w-0 border-t border-us27-line pt-2.5 sm:pt-3">
      <h3 id="topic-quiz-score-trend" className="pb-1 text-sm font-semibold text-us27-brand sm:pb-1.5 sm:text-base">
        {titles[trend.unit]}
      </h3>
      <ol aria-label="Score trend, oldest first" className="divide-y divide-us27-line">
        {trend.points.map(point => {
          const result = individual ? point.scorePercent : quizAccuracy(point);
          const active = result !== null;
          const Row = active ? "button" : "div";
          const submittedAt = individual ? new Date(point.submittedAt) : null;
          const label = submittedAt ? quizScoreDay.format(submittedAt) : calendarQuizRange(point, trend.unit);
          const time = submittedAt ? quizScoreTime.format(submittedAt) + " IST" : "";
          const count = point.count === 1 ? "1 quiz" : point.count + " quizzes";
          const score = active ? quizScoreNumber.format(result) + "%" : "No quizzes";
          const action = individual ? "Review quiz from " + label + ", " + time : "View quizzes for " + label + ", " + count;

          return (
            <li key={individual ? point._id : point.from}>
              <Row type={active ? "button" : undefined}
                onClick={active ? () => onOpenPoint(point) : undefined}
                aria-label={active ? action + ", " + score : undefined}
                className={rowClass + (active ? " min-h-11 rounded-md hover:bg-us27-brand/5 " + focus : " min-h-9")}>
                {individual ? (
                  <time dateTime={point.submittedAt} className="min-w-0 text-xs leading-snug text-us27-muted [overflow-wrap:anywhere]">
                    <span className="block text-us27-ink">{label}</span>
                    <span className="block">{time}</span>
                  </time>
                ) : (
                  <span className="min-w-0 text-xs leading-snug text-us27-muted [overflow-wrap:anywhere]">
                    <span className="block text-us27-ink">{label}</span>
                    {active && <span className="block">{count}</span>}
                  </span>
                )}
                {active ? <QuizAccuracyBar value={result} /> :
                  <span className="border-b border-dashed border-slate-300" aria-hidden="true" />}
                <span className="flex min-w-0 flex-wrap items-center justify-end gap-x-0.5 text-right text-xs font-semibold tabular-nums text-us27-brand sm:gap-x-1 sm:text-sm">
                  {score}
                  {active && <FiChevronRight className="h-3.5 w-3.5 shrink-0 text-us27-muted" aria-hidden="true" />}
                </span>
              </Row>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

QuizScoreTrend.propTypes = {
  trend: PropTypes.shape({
    unit: PropTypes.oneOf(Object.keys(titles)).isRequired,
    points: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  onOpenPoint: PropTypes.func.isRequired,
};
