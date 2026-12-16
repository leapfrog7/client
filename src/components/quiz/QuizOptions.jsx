import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FiCheck, FiChevronDown, FiSliders } from "react-icons/fi";
import { focus } from "../homepage/ui";

const modes = [
  { label: "Unattempted only", random: false },
  { label: "Random practice", random: true },
];

export default function QuizOptions({ showAllQuestions, onQuestionSetChange, disabled = false, align = "start" }) {
  const [open, setOpen] = useState(false);
  const [placeAbove, setPlaceAbove] = useState(false);
  const panelId = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const panel = useRef(null);
  const tabbing = useRef(false);
  const expanded = open && !disabled;

  useLayoutEffect(() => {
    if (!expanded) return;
    const place = () => {
      const rect = trigger.current.getBoundingClientRect();
      const required = panel.current.offsetHeight + 8;
      setPlaceAbove(window.innerHeight - rect.bottom < required && rect.top > required);
    };
    place();
    window.addEventListener("resize", place);
    panel.current.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    return () => window.removeEventListener("resize", place);
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = event => {
      tabbing.current = false;
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss, true);
    return () => document.removeEventListener("pointerdown", dismiss, true);
  }, [expanded]);

  function closeAndRestoreFocus() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function onKeyDown(event) {
    if (!expanded) return;
    tabbing.current = event.key === "Tab";
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      closeAndRestoreFocus();
    }
  }

  return (
    <div ref={root} className={"relative min-w-0 " + (align === "end" ? "ml-auto" : "")}
      onKeyDown={onKeyDown}
      onBlur={event => {
        // Pointer dismissal is handled separately so a WebKit focus change cannot interrupt a choice.
        const next = event.relatedTarget;
        if (tabbing.current && next instanceof Node && !event.currentTarget.contains(next)) setOpen(false);
      }}>
      <button ref={trigger} type="button" aria-expanded={expanded} aria-controls={panelId}
        disabled={disabled} onClick={() => setOpen(value => !value)}
        className={"inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-sm font-medium text-us27-brand [overflow-wrap:anywhere] hover:bg-slate-100 disabled:opacity-60 sm:gap-2 " +
          (expanded ? "bg-us27-brand/5 " : "") + focus}>
        <FiSliders aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>Quiz options</span>
        <FiChevronDown aria-hidden="true" className={"h-3.5 w-3.5 shrink-0 " + (expanded ? "rotate-180" : "")} />
      </button>
      <div ref={panel} id={panelId} role="group" aria-label="Question set" hidden={!expanded}
        className={"absolute z-30 w-[min(13rem,calc(100vw-2rem))] rounded-xl border border-us27-line bg-white p-1 shadow-lg " +
          (align === "end" ? "right-0 " : "left-0 ") + (placeAbove ? "bottom-full mb-1" : "top-full mt-1")}>
        {modes.map(({ label, random }) => {
          const selected = showAllQuestions === random;
          return (
            <button type="button" key={label} aria-pressed={selected} onClick={() => {
              closeAndRestoreFocus();
              if (!selected) onQuestionSetChange(random);
            }} className={"flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm font-medium text-us27-brand [overflow-wrap:anywhere] hover:bg-slate-100 " +
              (selected ? "bg-us27-brand/5 " : "") + focus}>
              {label}
              {selected && <FiCheck aria-hidden="true" className="h-4 w-4 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

QuizOptions.propTypes = {
  showAllQuestions: PropTypes.bool.isRequired,
  onQuestionSetChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  align: PropTypes.oneOf(["start", "end"]),
};
