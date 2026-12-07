import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { formatDuration } from "../Admin/mocks/mockFormatters";
import ClosedMockPracticeResult from "./ClosedMockPracticeResult";

const primaryButton = "inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-teal-700";
const secondaryButton = "inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-teal-700 disabled:opacity-50";

export default function ClosedMockPractice({ paper }) {
  const [attempt, setAttempt] = useState(null);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(() => Math.ceil(paper.durationMs / 1000));
  const [confirming, setConfirming] = useState(false);
  const questionHeading = useRef(null);
  const finishButton = useRef(null);
  const deadline = attempt && !attempt.finishedAt ? attempt.deadline : null;

  const finish = useCallback((now) => {
    setAttempt((current) => current && !current.finishedAt
      ? { ...current, finishedAt: Math.min(now, current.deadline) }
      : current);
  }, []);

  useEffect(() => {
    if (deadline === null) return;
    function updateTimer() {
      const now = Date.now();
      setRemaining(Math.max(0, Math.ceil((deadline - now) / 1000)));
      if (now >= deadline) finish(now);
    }

    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    document.addEventListener("visibilitychange", updateTimer);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", updateTimer);
    };
  }, [deadline, finish]);

  useEffect(() => {
    if (deadline !== null) questionHeading.current?.focus();
  }, [deadline]);

  function start() {
    const firstAttempt = {
      deadline: Date.now() + paper.durationMs,
      answers: Array(paper.questions.length).fill(null),
      finishedAt: null,
    };
    setAttempt((current) => current ?? firstAttempt);
  }

  function choose(option) {
    const now = Date.now();
    if (now >= deadline) {
      finish(now);
      return;
    }

    setAttempt((current) => {
      if (!current || current.finishedAt) return current;
      const answers = current.answers.slice();
      answers[index] = option;
      return { ...current, answers };
    });
  }

  if (attempt?.finishedAt) {
    return <ClosedMockPracticeResult paper={paper} attempt={attempt} />;
  }

  if (!attempt) {
    return (
      <section aria-labelledby="practice-ready" className="space-y-4 rounded-xl bg-slate-50 p-4 sm:p-6">
        <h2 id="practice-ready" className="text-base font-bold text-slate-950">Ready to practise?</h2>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-slate-700">
          <span>{paper.questions.length} questions</span>
          <span>{paper.durationMinutes} minutes</span>
          <span>+{paper.correctMarks} correct · −{Number(paper.negativeMarks.toFixed(4))} wrong</span>
        </p>
        <p className="max-w-prose text-sm leading-6 text-slate-600">
          Keep this page open while practising. After you finish, download the PDF to keep your answers and score.
        </p>
        <button type="button" onClick={start} className={primaryButton}>Start practice</button>
      </section>
    );
  }

  const question = paper.questions[index];
  const selected = attempt.answers[index];
  const total = paper.questions.length;
  const answered = attempt.answers.filter((option) => option !== null).length;
  const unanswered = total - answered;

  return (
    <section aria-label="Timed practice" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-slate-50 px-3 py-2 text-sm sm:px-4">
        <span className="text-slate-700">{answered} of {total} answered</span>
        <span role="timer" className={remaining <= 60 ? "font-bold tabular-nums text-red-800" : "font-semibold tabular-nums text-slate-900"}>
          Time left {formatDuration(remaining)}
        </span>
      </div>

      <article className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 ref={questionHeading} tabIndex={-1} className="text-sm font-bold text-slate-600">
            Question {index + 1} of {total}
          </h2>
          <label className="flex max-w-full items-center gap-2 text-sm text-slate-700">
            <span>Go to</span>
            <select
              aria-label="Go to question"
              value={index}
              onChange={(event) => setIndex(Number(event.target.value))}
              className="min-h-11 min-w-0 rounded-lg border border-slate-300 bg-white px-2"
            >
              {attempt.answers.map((answer, number) => (
                <option key={paper.questions[number]._id} value={number}>
                  {number + 1} · {answer === null ? "Blank" : "Answered"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset className="min-w-0 space-y-2">
          <legend className="pb-3 text-base font-semibold leading-7 text-slate-950 whitespace-pre-wrap [overflow-wrap:anywhere]">
            {question.questionText}
          </legend>
          {question.options.map((option, number) => (
            <label
              key={number}
              className={
                "flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm leading-6 focus-within:ring-2 focus-within:ring-teal-600 " +
                (number === selected ? "border-teal-500 bg-teal-50 text-teal-950" : "border-slate-200 text-slate-800 hover:bg-slate-50")
              }
            >
              <input
                className="mt-1 size-4 flex-none accent-teal-700"
                type="radio"
                name={"practice-answer-" + question._id}
                checked={number === selected}
                onChange={() => choose(number)}
              />
              <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
                <span className="mr-2 font-bold">{String.fromCharCode(65 + number)}.</span>
                {option.optionText}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)} className={secondaryButton}>Previous</button>
            <button type="button" disabled={index === total - 1} onClick={() => setIndex(index + 1)} className={secondaryButton}>Next</button>
          </div>
          {selected !== null ? (
            <button type="button" onClick={() => choose(null)} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-teal-800 hover:bg-teal-50">
              Clear answer
            </button>
          ) : null}
        </div>
      </article>

      <div className="space-y-2">
        <button
          ref={finishButton}
          type="button"
          aria-expanded={confirming}
          onClick={() => setConfirming((open) => !open)}
          className={secondaryButton}
        >
          Finish practice
        </button>
        {confirming ? (
          <div className="space-y-3 rounded-lg bg-slate-50 p-3">
            <p className="text-sm text-slate-700">
              {unanswered
                ? `${unanswered} ${unanswered === 1 ? "question is" : "questions are"} unanswered.`
                : "You have answered every question."}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => finish(Date.now())} className={primaryButton}>Submit practice</button>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  finishButton.current?.focus();
                }}
                className={secondaryButton}
              >
                Keep practising
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

ClosedMockPractice.propTypes = {
  paper: PropTypes.shape({
    questions: PropTypes.arrayOf(PropTypes.object).isRequired,
    durationMinutes: PropTypes.number.isRequired,
    durationMs: PropTypes.number.isRequired,
    correctMarks: PropTypes.number.isRequired,
    negativeMarks: PropTypes.number.isRequired,
  }).isRequired,
};
