import { useId } from "react";
import PropTypes from "prop-types";
import { FiCheck } from "react-icons/fi";

export default function QuestionCard({
  currentQuestion,
  currentQuestionIndex,
  totalQuestions,
  userAnswer,
  onOptionClick,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
}) {
  const id = useId();
  const countId = id + "-count";
  const answerName = id + "-answer";

  return (
    <section
      aria-labelledby="topic-quiz-question-heading"
      className="study-surface min-w-0 bg-us27-surface font-us27 text-us27-ink"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <p id={countId} className="font-semibold tabular-nums text-us27-brand">
          Question {currentQuestionIndex + 1}
          {totalQuestions ? ` of ${totalQuestions}` : ""}
        </p>
        <p className="text-us27-muted">Select one answer</p>
      </div>

      <h2
        id="topic-quiz-question-heading"
        tabIndex={-1}
        aria-describedby={countId}
        className="study-copy mb-4 scroll-mt-24 whitespace-pre-line rounded-sm text-base font-semibold leading-7 text-us27-ink [overflow-wrap:anywhere] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-us27-brand sm:mb-5 sm:text-lg sm:leading-8"
      >
        {currentQuestion.questionText}
      </h2>

      <fieldset className="min-w-0 space-y-2">
        <legend className="sr-only">
          Answers for question {currentQuestionIndex + 1}. Choose one answer.
        </legend>
        {currentQuestion.options.map((option, idx) => {
          const selected = userAnswer === option;
          const letter = String.fromCharCode(65 + idx);

          return (
            <label key={idx} className="relative block min-w-0 cursor-pointer">
              <input
                type="radio"
                name={answerName}
                value={idx}
                checked={selected}
                onChange={() => onOptionClick(option)}
                aria-label={`Option ${letter}: ${option}`}
                className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
              <span
                className={`flex min-h-11 min-w-0 items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-us27-brand peer-disabled:cursor-not-allowed peer-disabled:opacity-60 motion-reduce:transition-none sm:gap-3 sm:py-3 sm:text-base ${
                  selected
                    ? "border-us27-brand bg-us27-brand/5 text-us27-ink"
                    : "border-us27-line/80 bg-us27-surface text-us27-ink hover:border-us27-brand/40 hover:bg-slate-50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    selected
                      ? "border-us27-brand bg-us27-brand text-white"
                      : "border-us27-line bg-white text-us27-muted"
                  }`}
                >
                  {selected ? <FiCheck className="h-3.5 w-3.5" /> : letter}
                </span>
                <span className="study-copy min-w-0 flex-1 whitespace-pre-line leading-6 [overflow-wrap:anywhere]">
                  {option}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>
    </section>
  );
}

QuestionCard.propTypes = {
  currentQuestion: PropTypes.object.isRequired,
  currentQuestionIndex: PropTypes.number.isRequired,
  totalQuestions: PropTypes.number,
  userAnswer: PropTypes.string,
  onOptionClick: PropTypes.func.isRequired,
  onTouchStart: PropTypes.func.isRequired,
  onTouchMove: PropTypes.func.isRequired,
  onTouchEnd: PropTypes.func.isRequired,
};
