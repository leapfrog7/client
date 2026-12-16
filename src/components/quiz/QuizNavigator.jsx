import { useId } from "react";
import PropTypes from "prop-types";
import { FiBookmark, FiChevronDown, FiEye, FiEyeOff, FiFlag, FiGrid, FiMessageSquare, FiXCircle } from "react-icons/fi";
import { focus } from "../homepage/ui";
import QuestionPalette from "./QuestionPalette";
import QuizOptions from "./QuizOptions";

const actionClass = "inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-left text-sm sm:gap-2 sm:px-2 " +
  "font-medium [overflow-wrap:anywhere] disabled:cursor-not-allowed disabled:opacity-60 " + focus;

export default function QuizNavigator({
  open, onOpenChange, locked, quizData, selectedAnswers, currentQuestionIndex, bookmarkedQuestions,
  flagged, onJump, answerId, answerVisible, onToggleAnswer, onToggleFlag, onBookmark, loadingBookmark,
  onClearSelection, onOpenFeedback, showAllQuestions, onQuestionSetChange,
}) {
  const panelId = useId();
  const questionId = String(quizData[currentQuestionIndex]._id);
  const answeredCount = Object.keys(selectedAnswers).length;
  const isFlagged = flagged.has(questionId);
  const isBookmarked = bookmarkedQuestions.includes(questionId);
  const AnswerIcon = answerVisible ? FiEyeOff : FiEye;

  return (
    <aside aria-label="Quiz navigator" className="min-w-0 rounded-xl bg-slate-50">
      <div className="flex flex-wrap items-center justify-between gap-x-1 px-2 py-1 sm:px-3">
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => onOpenChange(!open)}
          className={actionClass + " flex-1 font-semibold text-us27-brand hover:bg-slate-100"}>
          <FiGrid aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>Quiz navigator</span>
          <FiChevronDown aria-hidden="true" className={"h-3.5 w-3.5 shrink-0 " + (open ? "rotate-180" : "")} />
        </button>
        <button id="topic-quiz-answer-toggle" type="button" aria-expanded={answerVisible} aria-controls={answerId}
          onClick={onToggleAnswer}
          className={actionClass + (answerVisible ? " bg-emerald-50 text-emerald-900 hover:bg-emerald-100" : " text-us27-brand hover:bg-slate-100")}>
          <AnswerIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
          {answerVisible ? "Hide answer" : "Show answer"}
        </button>
      </div>

      <div id={panelId} hidden={!open} className="min-w-0 space-y-2.5 px-3 pb-2 sm:px-4">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-medium text-us27-muted">
          <span className="tabular-nums">{answeredCount}/{quizData.length} answered</span>
          {showAllQuestions && <span>Random practice</span>}
        </div>
        <progress max={quizData.length} value={answeredCount} aria-label="Answered questions"
          aria-valuetext={answeredCount + " of " + quizData.length + " answered"}
          className="block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-slate-200 [&::-moz-progress-bar]:bg-us27-brand [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-us27-brand" />
        <QuestionPalette quizData={quizData} selectedAnswers={selectedAnswers} bookmarkedQuestions={bookmarkedQuestions}
          flagged={flagged} currentQuestionIndex={currentQuestionIndex} onJump={onJump} />

        <div role="group" aria-label={"Question " + (currentQuestionIndex + 1) + " actions"}
          className="flex min-w-0 flex-wrap items-start gap-x-1 border-t border-us27-line pt-1">
          <button type="button" onClick={onToggleFlag} aria-pressed={isFlagged}
            aria-label={isFlagged ? "Unflag question" : "Flag question"}
            className={actionClass + (isFlagged ? " bg-amber-100 text-amber-900 hover:bg-amber-200" : " text-us27-brand hover:bg-white")}>
            <FiFlag aria-hidden="true" className={"h-4 w-4 shrink-0 " + (isFlagged ? "fill-amber-200" : "")} />
            {isFlagged ? "Unflag" : "Flag"}
          </button>
          <button type="button" onClick={onBookmark} disabled={loadingBookmark} aria-busy={loadingBookmark}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark question"}
            aria-pressed={isBookmarked} className={actionClass + (isBookmarked ?
              " bg-us27-accent/30 text-us27-brand hover:bg-us27-accent/50" : " text-us27-brand hover:bg-white")}>
            {loadingBookmark ?
              <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" /> :
              <FiBookmark aria-hidden="true" className={"h-4 w-4 shrink-0 " + (isBookmarked ? "fill-us27-accent" : "")} />}
            {isBookmarked ? "Remove bookmark" : "Bookmark"}
          </button>
          {selectedAnswers[currentQuestionIndex] != null && (
            <button type="button" onClick={onClearSelection} className={actionClass + " text-us27-muted hover:bg-white"}>
              <FiXCircle aria-hidden="true" className="h-4 w-4 shrink-0" /> Clear selection
            </button>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-start gap-x-1 border-t border-us27-line pt-1">
          {!locked && (
            <button type="button" aria-haspopup="dialog" onClick={onOpenFeedback}
              className={actionClass + " text-us27-brand hover:bg-slate-100"}>
              <FiMessageSquare aria-hidden="true" className="h-4 w-4 shrink-0" /> Question feedback
            </button>
          )}
          <QuizOptions showAllQuestions={showAllQuestions} onQuestionSetChange={onQuestionSetChange} disabled={locked} align="end" />
        </div>
      </div>
    </aside>
  );
}

QuizNavigator.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  locked: PropTypes.bool.isRequired,
  quizData: PropTypes.array.isRequired,
  selectedAnswers: PropTypes.object.isRequired,
  currentQuestionIndex: PropTypes.number.isRequired,
  bookmarkedQuestions: PropTypes.array.isRequired,
  flagged: PropTypes.instanceOf(Set).isRequired,
  onJump: PropTypes.func.isRequired,
  answerId: PropTypes.string.isRequired,
  answerVisible: PropTypes.bool.isRequired,
  onToggleAnswer: PropTypes.func.isRequired,
  onToggleFlag: PropTypes.func.isRequired,
  onBookmark: PropTypes.func.isRequired,
  loadingBookmark: PropTypes.bool.isRequired,
  onClearSelection: PropTypes.func.isRequired,
  onOpenFeedback: PropTypes.func.isRequired,
  showAllQuestions: PropTypes.bool.isRequired,
  onQuestionSetChange: PropTypes.func.isRequired,
};
