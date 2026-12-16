import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { FiCheck, FiCircle, FiFlag, FiMinus, FiRotateCcw } from "react-icons/fi";
import { HomeButton } from "../../components/homepage/HomeControls";
import { focus } from "../../components/navigation/ui";

const tileStates = {
  answered: {
    label: "Answered", Icon: FiCheck, tone: "border-emerald-300 bg-emerald-100 text-emerald-950", hover: "hover:bg-emerald-200", iconTone: "text-emerald-800",
  },
  unanswered: {
    label: "Unanswered", Icon: FiMinus, tone: "border-red-300 bg-red-100 text-red-950", hover: "hover:bg-red-200", iconTone: "text-red-800",
  },
  unattempted: {
    label: "Unattempted", Icon: FiCircle, tone: "border-slate-300 bg-slate-100 text-slate-700", hover: "hover:bg-slate-200", iconTone: "text-slate-600",
  },
  marked: {
    label: "Marked for review", Icon: FiFlag, tone: "border-amber-300 bg-amber-100 text-amber-950", hover: "hover:bg-amber-200",
  },
};
const legend = [
  { label: "Current", tone: "border-2 border-us27-brand bg-white" },
  tileStates.answered,
  tileStates.unanswered,
  tileStates.unattempted,
  tileStates.marked,
];

export default function MockQuestionNavigator({ entries, currentIndex, locked, onJump, onToggleReview, onClearResponse }) {
  const scroller = useRef(null);
  const selected = useRef(null);
  const currentEntry = entries[currentIndex];

  useEffect(() => {
    const list = scroller.current;
    const active = selected.current;
    if (!list || !active) return;
    // The phone dialog can mount the grid before its scroll area becomes visible.
    const observer = new ResizeObserver(() => {
      const height = list.clientHeight;
      if (!height) return;
      const top = active.offsetTop;
      if (top < list.scrollTop || top + active.offsetHeight > list.scrollTop + height) {
        list.scrollTop = Math.max(0, top - height / 2);
      }
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [currentIndex]);

  return (
    <div className="min-w-0 space-y-3">
      <nav aria-label="Question numbers" className="min-w-0 [container-type:inline-size]">
        <div ref={scroller} className="relative max-h-[min(18rem,44dvh)] overflow-y-auto overscroll-contain p-1 [scrollbar-gutter:stable]">
          <div className="grid min-w-0 grid-cols-4 gap-1.5 [@container_(min-width:320px)]:grid-cols-6">
            {entries.map(({ id, answered, visited, marked }, index) => {
              const current = index === currentIndex;
              const opened = visited || current || marked;
              const responseState = answered ? tileStates.answered : opened ? tileStates.unanswered : tileStates.unattempted;
              const tileState = marked ? tileStates.marked : responseState;
              const ResponseIcon = responseState.Icon;
              return (
                <button key={id} ref={current ? selected : undefined} type="button"
                  disabled={locked} onClick={() => onJump(index)} aria-current={current ? "step" : undefined}
                  aria-label={"Question " + (index + 1) + ", " + responseState.label.toLowerCase() + (marked ? ", marked for review" : "")}
                  className={"flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-md border p-1 text-sm font-semibold tabular-nums transition-colors motion-reduce:transition-none disabled:opacity-60 " +
                    focus + " " + tileState.tone + " " + tileState.hover + (current ? " ring-2 ring-us27-brand ring-offset-1" : "")}>
                  <span className="min-w-0 [overflow-wrap:anywhere]">{index + 1}</span>
                  <span aria-hidden="true" className="flex max-w-full flex-wrap items-center justify-center gap-1">
                    <ResponseIcon className={"h-3 w-3 shrink-0 " + responseState.iconTone} />
                    {marked && <FiFlag className="h-3 w-3 shrink-0 text-amber-900" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <ul aria-label="Question tile key" className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 px-1 text-xs text-us27-muted">
          {legend.map(({ label, Icon, tone }) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={"grid h-5 w-5 shrink-0 place-items-center rounded border " + tone}>
                {Icon && <Icon className="h-3 w-3" />}
              </span>
              {label}
            </li>
          ))}
        </ul>
      </nav>
      {currentEntry && (
        <div role="group" aria-label={"Question " + (currentIndex + 1) + " actions"} className="flex flex-wrap gap-2 border-t border-us27-line pt-3">
          <HomeButton variant={currentEntry.marked ? "text" : "secondary"}
            disabled={locked} aria-pressed={currentEntry.marked} onClick={onToggleReview}>
            <FiFlag aria-hidden="true" className="h-4 w-4 shrink-0" /> {currentEntry.marked ? "Unmark review" : "Mark for review"}
          </HomeButton>
          <HomeButton disabled={locked || !currentEntry.answered} onClick={onClearResponse}>
            <FiRotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" /> Clear response
          </HomeButton>
        </div>
      )}
    </div>
  );
}

MockQuestionNavigator.propTypes = {
  entries: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    answered: PropTypes.bool.isRequired,
    visited: PropTypes.bool.isRequired,
    marked: PropTypes.bool.isRequired,
  })).isRequired,
  currentIndex: PropTypes.number.isRequired,
  locked: PropTypes.bool.isRequired,
  onJump: PropTypes.func.isRequired,
  onToggleReview: PropTypes.func.isRequired,
  onClearResponse: PropTypes.func.isRequired,
};
