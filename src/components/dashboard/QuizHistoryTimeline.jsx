import { useId, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import PropTypes from "prop-types";
import { focus } from "../homepage/ui";
import { quizScoreDay, quizScoreNumber, quizScoreTime } from "../quiz/quizAnalyticsRanges";
import QuizHistoryDisclosure from "./QuizHistoryDisclosure";

const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const dayFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export default function QuizHistoryTimeline({ items, highlightedId, openId, latestId, reviewId, onSelect }) {
  const groups = new Map();
  for (const item of items) {
    const month = monthFormat.format(new Date(item.submittedAt));
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(item);
  }

  return (
    <ol aria-label="Quiz history by month, newest first" className="ml-1.5 space-y-2.5 border-l border-us27-line">
      {[...groups].map(([month, attempts]) => (
        <HistoryMonth key={month} month={month} attempts={attempts}
          {...{ highlightedId, openId, latestId, reviewId, onSelect }} />
      ))}
    </ol>
  );
}

function HistoryMonth({ month, attempts, highlightedId, openId, latestId, reviewId, onSelect }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const containsSelection = attempts.some(attempt => attempt._id === highlightedId);

  return (
    <li data-history-month className="relative min-w-0 pl-3 sm:pl-4">
      <span aria-hidden="true" className={"absolute -left-px top-5 size-2.5 -translate-x-1/2 rounded-full border-2 motion-safe:transition-colors " +
        (containsSelection ? "border-us27-brand bg-us27-accent" : "border-slate-300 bg-white")} />
      <button type="button" data-history-month-toggle aria-expanded={expanded} aria-controls={id}
        onClick={() => setExpanded(value => !value)}
        className={"flex min-h-11 w-full min-w-0 items-center gap-x-2 rounded-lg px-3 py-2.5 text-left motion-safe:transition-colors " +
          (containsSelection ? "bg-us27-accent/20 hover:bg-us27-accent/30 " : "bg-white hover:bg-us27-brand/5 ") + focus}>
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <span className="min-w-0 font-semibold text-us27-brand [overflow-wrap:anywhere]">{month}</span>
          <span className="text-xs tabular-nums text-us27-muted">{attempts.length} on this page</span>
        </span>
        <ChevronDown aria-hidden="true" className={"size-4 shrink-0 text-us27-muted motion-safe:transition-transform " + (expanded ? "rotate-180" : "")} />
      </button>
      <QuizHistoryDisclosure id={id} open={expanded}>
        <ol aria-label={"Quizzes in " + month + ", newest first"} className="mt-1 space-y-1 border-l border-us27-line pl-1.5 sm:pl-2">
          {attempts.map(item => (
            <HistoryAttempt key={item._id} item={item} selected={item._id === highlightedId} open={item._id === openId}
              latest={item._id === latestId} reviewId={reviewId} onSelect={onSelect} />
          ))}
        </ol>
      </QuizHistoryDisclosure>
    </li>
  );
}

function HistoryAttempt({ item, selected, open, latest, reviewId, onSelect }) {
  const date = new Date(item.submittedAt);
  const time = quizScoreTime.format(date);
  const score = quizScoreNumber.format(item.scorePercent) + "%";
  const correct = item.correct + " of " + item.totalQuestions + " correct";

  return (
    <li className="min-w-0">
      <button type="button" aria-expanded={open} aria-current={selected || undefined} aria-controls={open ? reviewId : undefined}
        aria-label={"Review quiz from " + quizScoreDay.format(date) + ", " + time + " IST, " + score + ", " + correct}
        onClick={event => onSelect(item._id, event.currentTarget)}
        className={"grid min-h-11 w-full min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-x-2 rounded-lg px-2.5 py-2.5 text-left motion-safe:transition-colors sm:gap-x-3 sm:px-3 " +
          (selected ? "bg-us27-accent/20 ring-1 ring-inset ring-us27-accent/50 " : "bg-white hover:bg-us27-brand/5 ") + focus}>
        <time dateTime={item.submittedAt} className="min-w-0 [overflow-wrap:anywhere]">
          <span className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-semibold leading-tight text-us27-ink">
            {dayFormat.format(date)}
            {latest && <span className="text-xs font-medium text-us27-brand">Latest</span>}
          </span>
          <span className="mt-0.5 block text-xs text-us27-muted">{time}</span>
        </time>
        <span className="min-w-0 text-right tabular-nums [overflow-wrap:anywhere]">
          <strong className="block text-base leading-tight text-us27-brand">{score}</strong>
          <span className="mt-0.5 block text-xs text-us27-muted">{correct}</span>
        </span>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-us27-muted" />
      </button>
    </li>
  );
}

const selectionProps = {
  highlightedId: PropTypes.string,
  openId: PropTypes.string,
  latestId: PropTypes.string,
  reviewId: PropTypes.string.isRequired,
  onSelect: PropTypes.func.isRequired,
};
QuizHistoryTimeline.propTypes = { items: PropTypes.arrayOf(PropTypes.object).isRequired, ...selectionProps };
HistoryMonth.propTypes = { month: PropTypes.string.isRequired, attempts: PropTypes.arrayOf(PropTypes.object).isRequired, ...selectionProps };
HistoryAttempt.propTypes = {
  item: PropTypes.object.isRequired, selected: PropTypes.bool.isRequired, open: PropTypes.bool.isRequired, latest: PropTypes.bool.isRequired,
  reviewId: PropTypes.string.isRequired, onSelect: PropTypes.func.isRequired,
};
