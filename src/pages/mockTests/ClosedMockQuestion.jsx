import PropTypes from "prop-types";

export default function ClosedMockQuestion({ question, index, selectedOptionIndex }) {
  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
        Question {index + 1}
      </h2>
      <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-base font-semibold leading-7 text-slate-950">
        {question.questionText}
      </p>
      <ol className="mt-4 space-y-2">
        {question.options.map((option, i) => (
          <li
            key={i}
            className={
              "rounded-lg border p-3 [overflow-wrap:anywhere] text-sm leading-6 " +
              (i === question.correctOptionIndex
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : i === selectedOptionIndex
                  ? "border-red-200 bg-red-50 text-red-950"
                  : "border-slate-200 text-slate-700")
            }
          >
            <span className="mr-2 font-bold">
              {String.fromCharCode(65 + i)}.
            </span>
            {option.optionText}
            {i === question.correctOptionIndex ? (
              <span className="ml-2 inline-block text-xs font-bold">
                Correct answer
              </span>
            ) : null}
            {i === selectedOptionIndex ? (
              <span className="ml-2 inline-block text-xs font-bold">Your answer</span>
            ) : null}
          </li>
        ))}
      </ol>
      {selectedOptionIndex === null ? (
        <p className="mt-3 text-sm font-medium text-slate-700">You left this question unanswered.</p>
      ) : null}
      {question.explanation ? (
        <div className="mt-4 rounded-lg bg-amber-50 p-3">
          <h3 className="text-xs font-bold text-amber-900">Explanation</h3>
          <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-6 text-slate-800">
            {question.explanation}
          </p>
        </div>
      ) : null}
    </article>
  );
}
ClosedMockQuestion.propTypes = {
  index: PropTypes.number.isRequired,
  selectedOptionIndex: PropTypes.number,
  question: PropTypes.shape({
    _id: PropTypes.string,
    questionText: PropTypes.string,
    correctOptionIndex: PropTypes.number,
    options: PropTypes.arrayOf(
      PropTypes.shape({ optionText: PropTypes.string }),
    ).isRequired,
    explanation: PropTypes.string,
  }).isRequired,
};
