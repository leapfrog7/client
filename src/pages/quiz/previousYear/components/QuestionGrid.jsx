import { memo, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Check } from "lucide-react";
import { focus } from "../../../../components/navigation/ui";

const QuestionGrid = memo(function QuestionGrid({ questions, answers, currentQuestionIndex, onSelectQuestion }) {
  const scroller = useRef(null);
  const selected = useRef(null);

  useEffect(() => {
    const list = scroller.current;
    const active = selected.current;
    if (!list || !active || !list.clientHeight) return;
    const start = active.offsetTop;
    const end = start + active.offsetHeight;
    if (start < list.scrollTop || end > list.scrollTop + list.clientHeight) {
      list.scrollTop = Math.max(0, start - list.clientHeight / 2);
    }
  }, [currentQuestionIndex]);

  return (
    <nav aria-label="Question numbers" className="min-w-0 space-y-2 [container-type:inline-size]">
      <div ref={scroller} className="relative max-h-[min(18rem,40dvh)] overflow-y-auto overscroll-contain p-1 [scrollbar-gutter:stable]">
        <div className="grid min-w-0 grid-cols-4 gap-1.5 [@container_(min-width:320px)]:grid-cols-6">
          {questions.map((_, index) => {
            const answered = answers[index] != null;
            const current = index === currentQuestionIndex;
            return (
              <button key={index} ref={current ? selected : undefined} type="button"
                aria-current={current ? "step" : undefined}
                aria-label={"Question " + (index + 1) + (answered ? ", answered" : ", unanswered")}
                onClick={() => onSelectQuestion(index)}
                className={"relative flex min-h-11 min-w-0 items-center justify-center rounded-md border p-1 text-sm font-semibold tabular-nums disabled:opacity-60 " + focus + " " +
                  (current ? "border-us27-brand bg-us27-brand text-white" :
                    answered ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100" :
                      "border-us27-line bg-white text-us27-brand hover:bg-slate-100")}>
                <span className="min-w-0 [overflow-wrap:anywhere]">{index + 1}</span>
                {answered && <Check aria-hidden="true" className={"absolute bottom-0.5 left-0.5 h-3 w-3 " + (current ? "text-white" : "text-emerald-800")} />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 px-1 text-xs text-us27-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-sm bg-us27-brand" /> Current
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Check aria-hidden="true" className="h-3 w-3 shrink-0 text-emerald-800" /> Answered
        </span>
      </div>
    </nav>
  );
});

QuestionGrid.propTypes = {
  questions: PropTypes.array.isRequired,
  answers: PropTypes.object.isRequired,
  currentQuestionIndex: PropTypes.number.isRequired,
  onSelectQuestion: PropTypes.func.isRequired,
};

export default QuestionGrid;
