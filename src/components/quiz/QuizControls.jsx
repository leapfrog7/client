import PropTypes from "prop-types";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { HomeButton } from "../homepage/HomeControls";

export default function QuizControls({ currentQuestionIndex, totalQuestions, onPrev, onNext, onSubmit, isSubmitting = false }) {
  const isLast = currentQuestionIndex === totalQuestions - 1;
  const actionLabel = isLast ? (isSubmitting ? "Submitting quiz" : "Submit quiz") : "Next question";

  return (
    <div role="group" aria-label="Move between questions"
      className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-us27-line/70 pt-3">
      <HomeButton onClick={onPrev} disabled={currentQuestionIndex === 0 || isSubmitting}
        aria-label="Previous question" className="flex-1 basis-24 sm:flex-none">
        <FiArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> Previous
      </HomeButton>
      <HomeButton variant="primary" onClick={isLast ? onSubmit : onNext} disabled={isSubmitting}
        aria-label={actionLabel} aria-busy={isLast && isSubmitting} className="flex-1 basis-24 sm:min-w-28 sm:flex-none">
        {isLast ? (isSubmitting ? "Submitting…" : "Submit quiz") : "Next"}
        {!isLast && <FiArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />}
      </HomeButton>
    </div>
  );
}

QuizControls.propTypes = {
  currentQuestionIndex: PropTypes.number.isRequired,
  totalQuestions: PropTypes.number.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
};
