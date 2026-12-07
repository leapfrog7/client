import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FaDownload } from "react-icons/fa";
import { formatScore } from "../Admin/mocks/mockFormatters";
import { scorePractice } from "./closedMockPracticeRules";
import ClosedMockQuestion from "./ClosedMockQuestion";

export default function ClosedMockPracticeResult({ paper, attempt }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef(null);
  const result = scorePractice(paper, attempt.answers);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  async function downloadPdf() {
    setDownloading(true);
    setError("");
    try {
      const { downloadAttemptPDF } = await import("../quiz/previousYear/utils/attemptPDF");
      const questions = paper.questions.map((question) => ({
        _id: question._id,
        questionText: question.questionText,
        options: question.options.map((option) => option.optionText),
      }));
      const evaluatedResponses = questions.map((question, index) => {
        const selected = attempt.answers[index];
        const correct = paper.questions[index].correctOptionIndex;
        const optionLabel = (number) => String.fromCharCode(65 + number) + ". " + question.options[number];
        return {
          questionId: question._id,
          userAnswer: selected === null ? null : optionLabel(selected),
          correctAnswer: optionLabel(correct),
          isCorrect: selected === correct,
        };
      });
      await downloadAttemptPDF({
        questions,
        evaluatedResponses,
        score: result.marks,
        caption: paper.title,
        submittedAt: attempt.finishedAt,
        documentTitle: "Undersigned — Closed mock practice",
        filename: "Undersigned-mock-practice-" + paper.id + ".pdf",
        maxScore: result.maximum,
      });
    } catch {
      setError("The PDF could not be prepared. Please try downloading again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <section aria-labelledby="practice-result" className="space-y-3 rounded-xl bg-teal-50 p-4 sm:p-6">
        <h2 ref={heading} tabIndex={-1} id="practice-result" className="text-lg font-bold text-slate-950">Practice result</h2>
        {attempt.finishedAt === attempt.deadline ? (
          <p className="text-sm text-slate-700">Time is up. Your answers have been scored.</p>
        ) : null}
        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-slate-700">Your score</dt>
            <dd className="font-bold tabular-nums text-slate-950">
              {formatScore(result.marks)} / {formatScore(result.maximum)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-700">Correct</dt>
            <dd className="font-bold tabular-nums text-emerald-900">{result.correct}</dd>
          </div>
          <div>
            <dt className="text-slate-700">Incorrect</dt>
            <dd className="font-bold tabular-nums text-red-900">{result.wrong}</dd>
          </div>
          <div>
            <dt className="text-slate-700">Unanswered</dt>
            <dd className="font-bold tabular-nums text-slate-950">{result.unanswered}</dd>
          </div>
        </dl>
        <p className="text-sm leading-6 text-slate-700">
          Download a copy with every question, your answers and the answer key before you leave.
        </p>
        <button
          type="button"
          disabled={downloading}
          onClick={downloadPdf}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-teal-700 disabled:opacity-60"
        >
          <FaDownload aria-hidden="true" />
          {downloading ? "Preparing PDF…" : "Download PDF"}
        </button>
        {error ? <p role="alert" className="text-sm font-medium text-red-900">{error}</p> : null}
      </section>
      <section aria-labelledby="practice-answers" className="space-y-3">
        <h2 id="practice-answers" className="text-base font-bold text-slate-950">Your answers</h2>
        {paper.questions.map((question, index) => (
          <ClosedMockQuestion
            key={question._id}
            question={question}
            index={index}
            selectedOptionIndex={attempt.answers[index]}
          />
        ))}
      </section>
    </>
  );
}

ClosedMockPracticeResult.propTypes = {
  paper: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    questions: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  attempt: PropTypes.shape({
    answers: PropTypes.arrayOf(PropTypes.number).isRequired,
    deadline: PropTypes.number.isRequired,
    finishedAt: PropTypes.number.isRequired,
  }).isRequired,
};
