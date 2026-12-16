import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FiDownload } from "react-icons/fi";
import { HomeButton } from "../../components/homepage/HomeControls";
import { formatScore } from "../Admin/mocks/mockFormatters";
import { scorePractice } from "./closedMockPracticeRules";
import MockAnswerReview from "./MockAnswerReview";
import { downloadMockReviewPdf } from "./downloadMockReviewPdf";

export default function ClosedMockPracticeResult({ paper, attempt }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef(null);
  const result = scorePractice(paper, attempt.answers);
  const entries = paper.questions.map((question, index) => ({
    question,
    userAnswer: { selectedOptionIndex: attempt.answers[index] },
  }));

  useEffect(() => {
    heading.current?.focus();
  }, []);

  async function downloadPdf() {
    setDownloading(true);
    setError("");
    try {
      await downloadMockReviewPdf({
        entries, score: result.marks, caption: paper.title, submittedAt: attempt.finishedAt,
        documentTitle: "Undersigned — Closed mock practice",
        filename: "Undersigned-mock-practice-" + paper.id + ".pdf", maxScore: result.maximum,
      });
    } catch {
      setError("The PDF could not be prepared. Please try downloading again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <section aria-labelledby="practice-result" className="space-y-3 rounded-xl bg-us27-brand/5 p-4 sm:p-6">
        <h2 ref={heading} tabIndex={-1} id="practice-result" className="text-lg font-bold text-us27-brand">Practice result</h2>
        {attempt.finishedAt === attempt.deadline ? (
          <p className="text-sm text-us27-muted">Time is up. Your answers have been scored.</p>
        ) : null}
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3 text-sm [overflow-wrap:anywhere]">
          <div>
            <dt className="text-us27-muted">Your score</dt>
            <dd className="font-bold tabular-nums text-us27-brand">
              {formatScore(result.marks)} / {formatScore(result.maximum)}
            </dd>
          </div>
          <div>
            <dt className="text-us27-muted">Correct</dt>
            <dd className="font-bold tabular-nums text-emerald-900">{result.correct}</dd>
          </div>
          <div>
            <dt className="text-us27-muted">Incorrect</dt>
            <dd className="font-bold tabular-nums text-red-900">{result.wrong}</dd>
          </div>
          <div>
            <dt className="text-us27-muted">Unanswered</dt>
            <dd className="font-bold tabular-nums text-us27-brand">{result.unanswered}</dd>
          </div>
        </dl>
        <p className="text-sm leading-6 text-us27-muted">
          Download a copy with every question, your answers and the answer key before you leave.
        </p>
        <HomeButton variant="primary" disabled={downloading} onClick={downloadPdf}>
          <FiDownload aria-hidden="true" className="h-4 w-4 shrink-0" />
          {downloading ? "Preparing PDF…" : "Download PDF"}
        </HomeButton>
        {error ? <p role="alert" className="text-sm font-medium text-red-900">{error}</p> : null}
      </section>
      <MockAnswerReview entries={entries} showResponses />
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
