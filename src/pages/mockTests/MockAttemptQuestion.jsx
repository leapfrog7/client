import { useId } from "react";
import PropTypes from "prop-types";
import { FiFlag } from "react-icons/fi";

export default function MockAttemptQuestion({ question, index, count, selectedIndex, marked, headingRef, onSelect }) {
  const id = useId();
  const headingId = id + "-prompt";
  const positionId = id + "-position";
  const options = Array.isArray(question.options) ? question.options : [];

  return (
    <div className="study-surface min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <p id={positionId} className="font-semibold tabular-nums text-us27-brand">Question {index + 1} of {count}</p>
        {marked && <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-1 text-amber-900">
          <FiFlag aria-hidden="true" className="h-4 w-4 shrink-0" /> Marked for review
        </span>}
      </div>

      <h2 id={headingId} ref={headingRef} tabIndex={-1} aria-describedby={positionId}
        className="study-copy scroll-mt-24 whitespace-pre-wrap rounded-sm text-base font-semibold leading-relaxed text-us27-ink [overflow-wrap:anywhere] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-us27-brand sm:text-lg">
        {question.questionText}
      </h2>

      <div role="radiogroup" aria-labelledby={headingId} className="mt-3 grid min-w-0 gap-2 sm:mt-4">
        {options.map((option, optionIndex) => {
          const selected = optionIndex === selectedIndex;
          const letter = String.fromCharCode(65 + optionIndex);
          return (
            <label key={optionIndex} className="relative block min-w-0 cursor-pointer has-[:disabled]:cursor-not-allowed">
              <input type="radio" name={id + "-choice"} value={optionIndex} checked={selected}
                aria-label={"Option " + letter + ": " + option.optionText}
                onChange={() => onSelect(optionIndex)} className="peer sr-only" />
              <span className="flex min-h-11 min-w-0 items-start gap-2.5 rounded-lg border border-us27-line bg-white px-3 py-2.5 text-us27-ink transition-colors motion-reduce:transition-none peer-checked:border-us27-brand peer-checked:bg-us27-brand/5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-us27-brand peer-disabled:opacity-70 hover:bg-slate-50">
                <span aria-hidden="true" className={"mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-semibold " +
                  (selected ? "border-us27-brand bg-us27-brand text-white" : "border-us27-line text-us27-muted")}>{letter}</span>
                <span className="study-copy min-w-0 flex-1 whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere] sm:text-base">
                  {option.optionText}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {(question.subject || question.topic) && (
        <p className="mt-3 text-sm leading-snug text-us27-muted [overflow-wrap:anywhere]">
          {[question.subject, question.topic].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
  );
}

MockAttemptQuestion.propTypes = {
  question: PropTypes.shape({
    questionText: PropTypes.string.isRequired,
    subject: PropTypes.string,
    topic: PropTypes.string,
    options: PropTypes.arrayOf(PropTypes.shape({ optionText: PropTypes.string.isRequired })),
  }).isRequired,
  index: PropTypes.number.isRequired,
  count: PropTypes.number.isRequired,
  selectedIndex: PropTypes.number,
  marked: PropTypes.bool.isRequired,
  headingRef: PropTypes.object.isRequired,
  onSelect: PropTypes.func.isRequired,
};
