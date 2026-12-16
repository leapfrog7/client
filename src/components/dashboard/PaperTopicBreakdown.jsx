import { useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../homepage/HomeControls";
import QuizAccuracyBar from "../quiz/QuizAccuracyBar";

const missed = topic => topic.wrong + topic.unanswered;
const difference = topic => Number.isFinite(topic.previousCorrect) ? topic.correct - topic.previousCorrect : null;

function TopicRow({ topic }) {
  const total = topic.correct + missed(topic);
  const delta = difference(topic);
  return (
    <li className="min-w-0 space-y-1.5 px-2.5 py-2.5 sm:px-3">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <h4 className="min-w-0 text-sm font-semibold text-us27-brand [overflow-wrap:anywhere]">{topic.name}</h4>
        <p className="text-sm font-semibold tabular-nums text-us27-ink">{topic.correct}/{total} correct</p>
      </div>
      <QuizAccuracyBar value={100 * topic.correct / total} />
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs tabular-nums text-us27-muted">
        <p>{topic.wrong} incorrect · {topic.unanswered} unanswered</p>
        {delta > 0 && <p className="inline-flex items-center gap-1 font-semibold text-emerald-800">
          <ArrowUpRight size={14} aria-hidden="true" /> Improved · +{delta} correct
        </p>}
        {delta < 0 && <p className="inline-flex items-center gap-1 font-semibold text-rose-800">
          <ArrowDownRight size={14} aria-hidden="true" /> {Math.abs(delta)} fewer correct
        </p>}
      </div>
    </li>
  );
}

export default function PaperTopicBreakdown({ topics, topicSource, skippedTopicQuestions }) {
  const [filter, setFilter] = useState("all");
  const canCompare = topics.some(topic => Number.isFinite(topic.previousCorrect));
  const filters = [
    { id: "all", label: "All topics" },
    { id: "work", label: "Needs work" },
    ...(canCompare ? [{ id: "improved", label: "Improved" }] : []),
  ];
  const visible = topics.filter(topic => filter === "all" || (filter === "work" ? missed(topic) > 0 : difference(topic) > 0));
  visible.sort((a, b) => (filter === "improved" ? difference(b) - difference(a) : missed(b) - missed(a)) ||
    a.name.localeCompare(b.name, "en-IN"));

  return (
    <section aria-label="Topic breakdown" className="min-w-0 space-y-2">
      <h3 className="text-base font-semibold text-us27-brand">Topic breakdown</h3>
      {!topics.length ? <p className="text-sm text-us27-muted">This result has no saved topic and answer detail to break down.</p> : (
        <>
          <p className="text-xs text-us27-muted">{canCompare ? "Changes are measured against the previous comparable attempt." : "Results from your latest attempt."}
            {topicSource === "paper" && " Topic labels come from the current paper."}</p>
          <div role="group" aria-label="Filter paper topics" className="flex min-w-0 flex-wrap gap-1.5">
            {filters.map(option => (
              <HomeButton key={option.id} variant="text" aria-pressed={filter === option.id}
                className="!px-2 !text-xs aria-pressed:!border-us27-accent aria-pressed:!bg-us27-accent/20"
                onClick={() => setFilter(option.id)}>{option.label}</HomeButton>
            ))}
          </div>
          {visible.length ? <ul className="min-w-0 divide-y divide-us27-line rounded-lg border border-us27-line">
            {visible.map(topic => <TopicRow key={topic.name} topic={topic} />)}
          </ul> : <p role="status" className="text-sm text-us27-muted">{filter === "improved" ?
            "No topics had more correct answers on this attempt." : "Every topic with saved answer details was answered correctly."}</p>}
          {skippedTopicQuestions > 0 && <p className="text-xs text-us27-muted">
            {skippedTopicQuestions} {skippedTopicQuestions === 1 ? "question had" : "questions had"} incomplete topic or answer data.
          </p>}
        </>
      )}
    </section>
  );
}

const topicShape = PropTypes.shape({ name: PropTypes.string.isRequired, correct: PropTypes.number.isRequired,
  wrong: PropTypes.number.isRequired, unanswered: PropTypes.number.isRequired, previousCorrect: PropTypes.number });
TopicRow.propTypes = { topic: topicShape.isRequired };
PaperTopicBreakdown.propTypes = { topics: PropTypes.arrayOf(topicShape).isRequired,
  topicSource: PropTypes.oneOf(["snapshot", "paper"]), skippedTopicQuestions: PropTypes.number };
