import PropTypes from "prop-types";
import { FiAlertCircle, FiList, FiShuffle } from "react-icons/fi";
import { HomeButton } from "../homepage/HomeControls";

export function QuizSkeleton() {
  return (
    <div role="status" className="min-w-0 rounded-xl bg-slate-50 p-3 sm:p-5">
      <p className="mb-3 text-sm font-medium text-us27-muted">Loading questions…</p>
      <div aria-hidden="true" className="space-y-2 motion-safe:animate-pulse">
        <div className="mb-3 h-4 w-3/4 rounded bg-slate-200" />
        {[1, 2, 3, 4].map(index => (
          <div key={index} className="h-11 w-full rounded-md bg-white ring-1 ring-slate-200" />
        ))}
      </div>
    </div>
  );
}

export function QuizErrorView({ error, onRetry }) {
  return (
    <div role="alert" className="min-w-0 rounded-xl bg-amber-50 p-4 text-amber-950 sm:p-5">
      <p className="flex items-center gap-2 font-semibold">
        <FiAlertCircle className="shrink-0" aria-hidden="true" /> Couldn’t load the quiz
      </p>
      <p className="mt-1 text-sm [overflow-wrap:anywhere]">{error}</p>
      <HomeButton className="mt-3" onClick={onRetry}>Retry</HomeButton>
    </div>
  );
}

export function QuizEmptyView({ showAllQuestions, onQuestionSetChange }) {
  return (
    <section className="min-w-0 rounded-xl bg-slate-50 p-4 text-us27-ink sm:p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold text-us27-brand">
        <FiList className="shrink-0" aria-hidden="true" /> {showAllQuestions ? "No questions available" : "No unattempted questions"}
      </h2>
      <p className="mt-1 text-sm text-us27-muted">
        {showAllQuestions ? "Questions will appear here when this topic has a practice set." : "Switch to random practice to revisit questions from this topic."}
      </p>
      <HomeButton variant={showAllQuestions ? "text" : "primary"} className="mt-3" onClick={() => onQuestionSetChange(!showAllQuestions)}>
        {!showAllQuestions && <FiShuffle className="shrink-0" aria-hidden="true" />}
        {showAllQuestions ? "Return to unattempted questions" : "Practise random questions"}
      </HomeButton>
    </section>
  );
}

QuizErrorView.propTypes = { error: PropTypes.string.isRequired, onRetry: PropTypes.func.isRequired };
QuizEmptyView.propTypes = { showAllQuestions: PropTypes.bool.isRequired, onQuestionSetChange: PropTypes.func.isRequired };
