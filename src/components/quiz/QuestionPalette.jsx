import PropTypes from "prop-types";
import { FiBookmark, FiCheck, FiFlag } from "react-icons/fi";
import { focus } from "../homepage/ui";

export default function QuestionPalette({ quizData, selectedAnswers, bookmarkedQuestions, flagged, currentQuestionIndex, onJump }) {
  return (
    <nav aria-label="Quiz questions" className="min-w-0 space-y-2.5 [container-type:inline-size]">
      <div className="grid min-w-0 grid-cols-4 gap-[6px] [@container_(min-width:312px)]:grid-cols-6">
        {quizData.map((question, index) => {
          const id = String(question._id);
          const answered = selectedAnswers[index] != null;
          const bookmarked = bookmarkedQuestions.includes(id);
          const isFlagged = flagged.has(id);
          const current = index === currentQuestionIndex;
          const status = [
            current && "Current question",
            answered ? "Answered" : "Not answered",
            bookmarked && "Bookmarked",
            isFlagged && "Flagged",
          ].filter(Boolean);

          return (
            <button key={id} type="button" onClick={() => onJump(index)} aria-current={current ? "step" : undefined}
              aria-label={"Question " + (index + 1) + ". " + status.join(". ")}
              className={"relative flex min-h-[44px] min-w-0 items-center justify-center rounded-lg border px-1 py-1.5 " +
                "text-sm font-semibold tabular-nums disabled:cursor-not-allowed disabled:opacity-60 " + focus + " " +
                (current ? "border-us27-brand bg-us27-brand text-white" :
                  answered ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100" :
                    "border-us27-line bg-white text-us27-muted hover:border-us27-brand/50 hover:bg-slate-100")}>
              <span className="min-w-0 [overflow-wrap:anywhere]">{index + 1}</span>
              {answered && <FiCheck aria-hidden="true" className={"absolute bottom-0.5 left-0.5 h-[10px] w-[10px] " +
                (current ? "text-white" : "text-emerald-800")} />}
              {bookmarked && <FiBookmark aria-hidden="true"
                className="absolute right-0.5 top-0.5 h-[12px] w-[12px] rounded-sm bg-us27-accent fill-us27-accent text-us27-brand" />}
              {isFlagged && <FiFlag aria-hidden="true"
                className="absolute bottom-0.5 right-0.5 h-[12px] w-[12px] rounded-sm bg-amber-100 text-amber-900" />}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-us27-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-sm bg-us27-brand" /> Current
        </span>
        <span className="inline-flex items-center gap-1">
          <FiCheck aria-hidden="true" className="h-3 w-3 shrink-0 text-emerald-800" /> Answered
        </span>
        <span className="inline-flex items-center gap-1">
          <FiBookmark aria-hidden="true" className="h-3 w-3 shrink-0 text-us27-brand" /> Bookmarked
        </span>
        <span className="inline-flex items-center gap-1">
          <FiFlag aria-hidden="true" className="h-3 w-3 shrink-0 text-amber-900" /> Flagged
        </span>
      </div>
    </nav>
  );
}

QuestionPalette.propTypes = {
  quizData: PropTypes.array.isRequired,
  selectedAnswers: PropTypes.object.isRequired,
  bookmarkedQuestions: PropTypes.array.isRequired,
  flagged: PropTypes.instanceOf(Set).isRequired,
  currentQuestionIndex: PropTypes.number.isRequired,
  onJump: PropTypes.func.isRequired,
};
