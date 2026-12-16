import PropTypes from "prop-types";
import { FiCheck, FiEyeOff, FiZap } from "react-icons/fi";
import { HomeButton } from "../homepage/HomeControls";

export default function QuizAnswer({ id, visible, question, onHide, onFetchAIExplanation }) {
  return (
    <div id={id} aria-hidden={!visible} inert={visible ? undefined : ""}
      className={"grid min-w-0 scroll-mt-24 transition-[grid-template-rows,opacity,visibility] duration-200 ease-out motion-reduce:transition-none " +
        (visible ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0")}>
      <div className="min-h-0 overflow-hidden">
        <div className="mt-3 space-y-1.5 rounded-lg bg-emerald-50/60 px-3 py-3 sm:mt-4 sm:px-4">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 sm:text-sm">
              <FiCheck aria-hidden="true" className="h-4 w-4 shrink-0" /> Correct answer
            </p>
            <HomeButton variant="text" className="!text-sm" aria-controls={id} onClick={onHide}>
              <FiEyeOff aria-hidden="true" className="h-4 w-4 shrink-0" /> Hide answer
            </HomeButton>
          </div>
          <p className="study-copy whitespace-pre-line text-sm font-semibold leading-relaxed text-us27-ink [overflow-wrap:anywhere] sm:text-base">
            {question.correctAnswer}
          </p>
          {question.explanation && (
            <p className="study-copy whitespace-pre-line text-sm leading-relaxed text-us27-muted [overflow-wrap:anywhere] sm:text-base">
              {question.explanation}
            </p>
          )}
          <HomeButton variant="text" className="!text-sm" onClick={() => onFetchAIExplanation(question._id)}>
            <FiZap aria-hidden="true" className="h-4 w-4 shrink-0" /> Get AI Insight
          </HomeButton>
        </div>
      </div>
    </div>
  );
}

QuizAnswer.propTypes = {
  id: PropTypes.string.isRequired,
  visible: PropTypes.bool.isRequired,
  question: PropTypes.object.isRequired,
  onHide: PropTypes.func.isRequired,
  onFetchAIExplanation: PropTypes.func.isRequired,
};
