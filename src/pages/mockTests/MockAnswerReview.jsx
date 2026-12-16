import { useState } from "react";
import PropTypes from "prop-types";
import { FiChevronDown } from "react-icons/fi";
import StudyTextSizeControl from "../../components/study/StudyTextSizeControl";
import { focus } from "../../components/navigation/ui";

const outcomes = {
  correct: { label: "Correct", tone: "bg-emerald-100 text-emerald-950" },
  incorrect: { label: "Incorrect", tone: "bg-red-100 text-red-950" },
  blank: { label: "Blank", tone: "bg-slate-100 text-slate-700" },
  recorded: { label: "Answered", tone: "bg-us27-brand/5 text-us27-brand" },
};

function optionIndex(value, length) {
  if ((typeof value !== "number" && typeof value !== "string") || String(value).trim() === "") return null;
  const index = Number(value);
  return Number.isInteger(index) && index >= 0 && index < length ? index : null;
}

function QuestionDisclosure({ row, showResponses }) {
  const { question, options, number, selected, correct, outcome } = row;
  const status = outcomes[outcome];
  return (
    <details className="group min-w-0">
      <summary className={"flex min-h-11 list-none cursor-pointer items-start gap-3 rounded-md px-2.5 py-3 hover:bg-slate-50 sm:px-3.5 [&::-webkit-details-marker]:hidden " + focus}>
        <span className="min-w-0 flex-1">
          <span className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
            <span className="tabular-nums text-us27-muted">Question {number}</span>
            {showResponses && <span className={"rounded-md px-1.5 py-0.5 text-xs " + status.tone}>{status.label}</span>}
          </span>
          <span className="study-copy line-clamp-2 whitespace-pre-wrap text-sm font-semibold leading-relaxed text-us27-ink [overflow-wrap:anywhere] group-open:line-clamp-none sm:text-base">
            {question.questionText || "Question text unavailable"}
          </span>
        </span>
        <FiChevronDown aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-us27-brand transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="min-w-0 space-y-3 px-2.5 pb-4 sm:px-3.5">
        {showResponses && selected === null && <p className="text-sm text-us27-muted">You left this question blank.</p>}
        {options.length > 0 && (
          <ol aria-label="Answer choices" className="grid min-w-0 gap-2 sm:grid-cols-2">
            {options.map((option, index) => {
              const isCorrect = index === correct;
              const isSelected = showResponses && index === selected;
              const label = isCorrect ? (isSelected ? "Your answer · Correct answer" : "Correct answer") : isSelected ? "Your answer" : null;
              return (
                <li key={index} className={"flex min-w-0 gap-2 rounded-lg border px-2.5 py-2 " +
                  (isCorrect ? "border-emerald-200 bg-emerald-50" : isSelected ? "border-red-200 bg-red-50" : "border-us27-line")}>
                  <span className="shrink-0 text-sm font-semibold text-us27-muted">{String.fromCharCode(65 + index)}.</span>
                  <div className="min-w-0">
                    <p className="study-copy whitespace-pre-wrap text-sm leading-relaxed text-us27-ink [overflow-wrap:anywhere] sm:text-base">
                      {typeof option === "string" ? option : option?.optionText}
                    </p>
                    {label && <p className={"mt-0.5 text-xs font-semibold " + (isCorrect ? "text-emerald-900" : "text-red-900")}>{label}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {question.explanation && (
          <div className="rounded-md bg-slate-50 px-3 py-2.5">
            <h3 className="text-sm font-semibold text-us27-brand">Explanation</h3>
            <p className="study-copy mt-1 whitespace-pre-wrap text-sm leading-relaxed text-us27-muted [overflow-wrap:anywhere] sm:text-base">
              {question.explanation}
            </p>
          </div>
        )}
      </div>
    </details>
  );
}

export default function MockAnswerReview({ entries, showResponses = false }) {
  const [filter, setFilter] = useState("all");
  const headingId = showResponses ? "mock-answer-review" : "mock-paper-review";
  const rows = entries.map(({ question = {}, userAnswer }, index) => {
    const options = Array.isArray(question?.options) ? question.options : [];
    const selected = optionIndex(userAnswer?.selectedOptionIndex, options.length);
    const correct = optionIndex(question?.correctOptionIndex, options.length);
    const outcome = selected === null ? "blank" : correct === null ? "recorded" : selected === correct ? "correct" : "incorrect";
    return { question: question ?? {}, options, number: index + 1, selected, correct, outcome };
  });
  const filters = [
    ["all", "All questions", rows.length],
    ["incorrect", "Incorrect", rows.filter(row => row.outcome === "incorrect").length],
    ["blank", "Blank", rows.filter(row => row.outcome === "blank").length],
    ["correct", "Correct", rows.filter(row => row.outcome === "correct").length],
  ];
  const visible = filter === "all" ? rows : rows.filter(row => row.outcome === filter);

  return (
    <section aria-labelledby={headingId} className="min-w-0 rounded-xl border border-us27-line bg-white px-1.5 py-2 sm:px-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-us27-line px-2.5 py-2.5 sm:px-3.5">
        <div className="min-w-0">
          <h2 id={headingId} tabIndex={-1} className="scroll-mt-8 text-lg font-semibold text-us27-brand sm:text-xl">
            {showResponses ? "Review answers" : "Paper questions"}
          </h2>
          <p role="status" className="text-sm text-us27-muted">
            {visible.length} {visible.length === 1 ? "question" : "questions"}
          </p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          {showResponses && (
            <label className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5 text-sm font-medium text-us27-muted">
              Show
              <select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Show questions"
                className={"min-h-11 min-w-0 max-w-full rounded-md border border-us27-line bg-white px-2 text-sm font-medium text-us27-brand " + focus}>
                {filters.map(([value, label, count]) => <option key={value} value={value}>{label} ({count})</option>)}
              </select>
            </label>
          )}
          <StudyTextSizeControl />
        </div>
      </div>
      {visible.length ? (
        <div className="divide-y divide-us27-line">
          {visible.map(row => <QuestionDisclosure key={row.number} row={row} showResponses={showResponses} />)}
        </div>
      ) : (
        <p className="px-2.5 py-3 text-sm text-us27-muted">
          {rows.length ? "No questions match this filter." : "No questions are available for this paper."}
        </p>
      )}
    </section>
  );
}

QuestionDisclosure.propTypes = { row: PropTypes.object.isRequired, showResponses: PropTypes.bool.isRequired };
MockAnswerReview.propTypes = {
  entries: PropTypes.arrayOf(PropTypes.shape({
    question: PropTypes.object,
    userAnswer: PropTypes.object,
  })).isRequired,
  showResponses: PropTypes.bool,
};
