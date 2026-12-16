import PropTypes from "prop-types";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { HomeButton } from "../../../../components/homepage/HomeControls";
import { focus } from "../../../../components/navigation/ui";
import { isAnswered } from "../utils/resultReview";

const statusTones = {
  correct: "bg-emerald-50 text-emerald-900",
  wrong: "bg-rose-50 text-rose-900",
  unanswered: "bg-slate-100 text-us27-muted",
};
const statuses = { correct: "Correct", wrong: "Incorrect", unanswered: "Unanswered" };

export default function ResultAnswerReview({ responses, questions, counts, filter, onChangeFilter, visibleRows, page, pages, onPage, expandedRows, onToggle }) {
  const filters = [
    ["all", "All questions", responses.length],
    ["wrong", "Incorrect", counts.wrong],
    ["unanswered", "Unanswered", counts.unanswered],
    ["correct", "Correct", counts.correct],
  ];
  return (
    <section aria-labelledby="pyq-answer-review" className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-us27-line pb-2">
        <h2 id="pyq-answer-review" tabIndex={-1} className="scroll-mt-8 text-lg font-semibold text-us27-brand sm:text-xl">Review answers</h2>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <label htmlFor="pyq-review-filter" className="text-sm font-semibold text-us27-muted">Show</label>
          <select id="pyq-review-filter" value={filter} onChange={e => onChangeFilter(e.target.value)}
            className={"block min-h-11 min-w-0 max-w-full rounded-md border border-us27-line bg-white px-2 text-sm font-medium text-us27-brand " + focus}>
            {filters.map(([value, label, count]) => <option key={value} value={value}>{label} ({count})</option>)}
          </select>
        </div>
      </div>
      <p role="status" className="sr-only">{visibleRows.length ? visibleRows.length + " questions on this page" : "No questions match this filter"}</p>
      {visibleRows.length ? (
        <div className="divide-y divide-us27-line">
          {visibleRows.map(response => (
            <ResultQuestion key={response.__index} response={response} question={questions[response.__index]}
              expanded={expandedRows.has(response.__index)} onToggle={open => onToggle(response.__index, open)} />
          ))}
        </div>
      ) : <p className="py-4 text-sm text-us27-muted">No questions match this filter.</p>}
      {pages > 1 && (
        <nav aria-label="Answer review pages" className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-us27-line pt-3">
          <HomeButton className="!text-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            <ChevronLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> Previous
          </HomeButton>
          <p className="text-sm text-us27-muted">Page {page} of {pages}</p>
          <HomeButton className="!text-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            Next <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </HomeButton>
        </nav>
      )}
    </section>
  );
}

function ResultQuestion({ response, question, expanded, onToggle }) {
  const answered = isAnswered(response);
  const status = !answered ? "unanswered" : response.isCorrect ? "correct" : "wrong";
  const correct = response.correctAnswer ?? question?.correctAnswer;
  return (
    <details open={expanded} onToggle={e => onToggle(e.currentTarget.open)} className="group min-w-0">
      <summary className={"flex min-h-11 list-none cursor-pointer items-start gap-2 rounded-md px-2 py-3 hover:bg-slate-50 [&::-webkit-details-marker]:hidden sm:px-3 " + focus}>
        <span className="min-w-0 flex-1">
          <span className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
            <span className="text-us27-muted">Question {response.__index + 1}</span>
            <span className={"rounded px-1.5 py-0.5 " + statusTones[status]}>{statuses[status]}</span>
          </span>
          <span className="study-copy block whitespace-pre-line text-sm font-semibold leading-relaxed text-us27-ink [overflow-wrap:anywhere] sm:text-base">
            {question?.questionText || "Question text unavailable"}
          </span>
        </span>
        <ChevronDown aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-us27-brand transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="space-y-3 px-2 pb-4 sm:px-3">
        <dl className="grid min-w-0 gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-xs font-semibold text-us27-muted">Your answer</dt>
            <dd className="study-copy mt-0.5 whitespace-pre-line text-sm leading-relaxed text-us27-ink [overflow-wrap:anywhere]">
              {answered ? String(response.userAnswer) : "Unanswered"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold text-emerald-900">Correct answer</dt>
            <dd className="study-copy mt-0.5 whitespace-pre-line text-sm leading-relaxed text-us27-ink [overflow-wrap:anywhere]">
              {correct == null ? "Unavailable" : String(correct)}
            </dd>
          </div>
        </dl>
        {Array.isArray(question?.options) && (
          <ul className="grid min-w-0 gap-1.5 sm:grid-cols-2" aria-label="Answer choices">
            {question.options.map((option, index) => {
              const choice = answered && response.userAnswer === option;
              const right = correct === option;
              return (
                <li key={index} className={"flex min-w-0 gap-2 rounded-md border px-2.5 py-2 " +
                  (right ? "border-emerald-200 bg-emerald-50" : choice ? "border-rose-200 bg-rose-50" : "border-us27-line")}>
                  <span className="shrink-0 text-sm font-semibold text-us27-muted">{String.fromCharCode(65 + index)}.</span>
                  <div className="min-w-0">
                    <p className="study-copy whitespace-pre-line text-sm leading-relaxed text-us27-ink [overflow-wrap:anywhere]">{String(option)}</p>
                    {(right || choice) && <p className={"text-xs font-semibold " + (right ? "text-emerald-900" : "text-rose-900")}>
                      {right && choice ? "Your choice · Correct" : right ? "Correct" : "Your choice"}
                    </p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {question?.explanation && (
          <div className="border-l-2 border-us27-line pl-3">
            <h3 className="text-sm font-semibold text-us27-brand">Explanation</h3>
            <p className="study-copy mt-1 whitespace-pre-line text-sm leading-relaxed text-us27-muted [overflow-wrap:anywhere]">{question.explanation}</p>
          </div>
        )}
      </div>
    </details>
  );
}

ResultAnswerReview.propTypes = {
  responses: PropTypes.array.isRequired, questions: PropTypes.array.isRequired, counts: PropTypes.object.isRequired,
  filter: PropTypes.string.isRequired, onChangeFilter: PropTypes.func.isRequired, visibleRows: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired, pages: PropTypes.number.isRequired, onPage: PropTypes.func.isRequired,
  expandedRows: PropTypes.instanceOf(Set).isRequired, onToggle: PropTypes.func.isRequired,
};
ResultQuestion.propTypes = {
  response: PropTypes.object.isRequired, question: PropTypes.object, expanded: PropTypes.bool.isRequired, onToggle: PropTypes.func.isRequired,
};
