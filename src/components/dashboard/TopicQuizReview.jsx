import { useId, useState } from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";
import { quizScoreDay, quizScoreNumber, quizScoreTime } from "../quiz/quizAnalyticsRanges";
import { HistoryPagination, HistoryStatus } from "./QuizHistoryControls";
import QuizHistoryDisclosure from "./QuizHistoryDisclosure";

export default function TopicQuizReview({ id, headingRef, headingAs: Heading, attempt, request, page, query, onClose, onPageChange }) {
  const titleId = useId();
  const { data, loading, error, retry } = request;
  const firstQuestion = data?.items.find(item => item.question)?.number;
  const submittedAt = attempt ? new Date(attempt.submittedAt) : null;

  function changePage(direction) {
    onPageChange(direction);
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }

  return (
    <section id={id} aria-labelledby={titleId}
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        event.preventDefault();
        onClose();
      }}
      className="min-w-0 space-y-3 rounded-xl border border-us27-line bg-white p-3 sm:p-4">
      <header className="space-y-2">
        <HomeButton onClick={onClose} variant="text" className="!border-transparent !bg-transparent !px-2 !text-sm hover:!bg-us27-brand/5">
          <ArrowLeft aria-hidden="true" className="size-4 shrink-0" /> Back to history
        </HomeButton>
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-lg bg-us27-accent/20 px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="min-w-0">
            <Heading ref={headingRef} tabIndex={-1} id={titleId} className={"rounded-sm text-base font-semibold text-us27-brand sm:text-lg " + focus}>
              Quiz review
            </Heading>
            {submittedAt && (
              <time dateTime={attempt.submittedAt} className="mt-1 block text-xs text-us27-muted sm:text-sm">
                {quizScoreDay.format(submittedAt)} · {quizScoreTime.format(submittedAt)} IST
              </time>
            )}
          </div>
          {attempt && (
            <div className="min-w-0 tabular-nums sm:text-right">
              <p className="text-lg font-bold leading-tight text-us27-brand">{quizScoreNumber.format(attempt.scorePercent)}%</p>
              <p className="text-xs text-us27-muted sm:text-sm">{attempt.correct} of {attempt.totalQuestions} correct</p>
            </div>
          )}
        </div>
      </header>
      <p className="text-xs leading-relaxed text-us27-muted sm:text-sm">
        {attempt && "The score is from your original submission. "}Questions and explanations are from the current question bank.
      </p>
      {query && <p className="text-sm font-medium text-us27-brand [overflow-wrap:anywhere]">Questions matching “{query}”</p>}
      <HistoryStatus loading={loading} error={error} retry={retry} label="questions" />
      {data?.items.length === 0 && (
        query || page > 1 ? (
          <p role="status" className="text-us27-muted">{query ? "No matching questions are available in this quiz." : "There are no questions on this page."}</p>
        ) : (
          <div role="status" className="rounded-lg bg-slate-50 px-3 py-3 text-us27-muted">
            <p className="font-semibold text-us27-brand">Score-only attempt</p>
            <p className="mt-1">This quiz was saved without its question list. New quizzes you submit will appear in History with their questions for review.</p>
          </div>
        )
      )}
      {data?.items.length > 0 && (
        <ol aria-label="Questions in this quiz" className="divide-y divide-us27-line border-y border-us27-line">
          {data.items.map(({ number, question }) => (
            <li key={number} className="min-w-0">
              {question ? (
                <ReviewedQuestion number={number} question={question} initiallyOpen={number === firstQuestion} />
              ) : <p className="px-1 py-2.5 text-us27-muted">{number}. This question is no longer in the bank.</p>}
            </li>
          ))}
        </ol>
      )}
      {(page > 1 || data?.next) && (
        <HistoryPagination label="Question review pages" page={page} previous={page > 1} next={!!data?.next}
          loading={loading} onChange={changePage} />
      )}
    </section>
  );
}

function ReviewedQuestion({ number, question, initiallyOpen }) {
  const [open, setOpen] = useState(initiallyOpen);
  const answerId = useId();
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={answerId} onClick={() => setOpen(value => !value)}
        className={"flex min-h-11 w-full min-w-0 items-start gap-2 rounded-md px-1 py-2.5 text-left hover:bg-us27-brand/5 " + focus}>
        <span className="min-w-0 flex-1 font-medium leading-relaxed text-us27-brand [overflow-wrap:anywhere]">
          <span className="mr-1.5 inline-block min-w-5 rounded bg-us27-brand/5 px-1 text-center font-semibold tabular-nums">{number}</span>
          <span>{question.questionText}</span>
        </span>
        <ChevronDown aria-hidden="true" className={"mt-0.5 size-4 shrink-0 text-us27-muted motion-safe:transition-transform " + (open ? "rotate-180" : "")} />
      </button>
      <QuizHistoryDisclosure id={answerId} open={open}>
        <div className="space-y-2.5 px-2 pb-3 sm:px-3">
          {Array.isArray(question.options) && question.options.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-us27-ink [overflow-wrap:anywhere]">
              {question.options.map((option, index) => <li key={index}>{option}</li>)}
            </ul>
          )}
          {(question.correctAnswer || question.explanation) && (
            <div className="rounded-md bg-emerald-50 px-2.5 py-2 [overflow-wrap:anywhere]">
              {question.correctAnswer && <p className="font-semibold text-emerald-900">Correct answer · {question.correctAnswer}</p>}
              {question.explanation && <p className="mt-1 text-us27-ink">{question.explanation}</p>}
            </div>
          )}
        </div>
      </QuizHistoryDisclosure>
    </>
  );
}

ReviewedQuestion.propTypes = {
  number: PropTypes.number.isRequired,
  question: PropTypes.shape({ questionText: PropTypes.string.isRequired, options: PropTypes.arrayOf(PropTypes.string),
    correctAnswer: PropTypes.string, explanation: PropTypes.string }).isRequired,
  initiallyOpen: PropTypes.bool.isRequired,
};

TopicQuizReview.propTypes = {
  id: PropTypes.string.isRequired,
  headingRef: PropTypes.shape({ current: PropTypes.any }).isRequired,
  headingAs: PropTypes.oneOf(["h2", "h3", "h4"]).isRequired,
  attempt: PropTypes.object,
  request: PropTypes.shape({ data: PropTypes.object, loading: PropTypes.bool.isRequired,
    error: PropTypes.bool.isRequired, retry: PropTypes.func.isRequired }).isRequired,
  page: PropTypes.number.isRequired,
  query: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onPageChange: PropTypes.func.isRequired,
};
