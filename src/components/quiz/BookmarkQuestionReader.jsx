import { useEffect, useId, useRef, useState } from "react";
import { BookmarkMinus, Check, ChevronLeft, ChevronRight, Ellipsis, Eye, EyeOff } from "lucide-react";
import PropTypes from "prop-types";
import ResponsiveDialog from "../common/ResponsiveDialog";
import { HomeButton } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";

export default function BookmarkQuestionReader({ question, headingRef, position, total, onMove, onRemove }) {
  const [revealed, setRevealed] = useState(false);
  const headingId = useId();
  const answerId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menu = useRef(null);
  const menuTrigger = useRef(null);
  const navigatingByTab = useRef(false);

  useEffect(() => {
    if (!menuOpen) return;
    function dismiss(event) {
      navigatingByTab.current = false;
      if (!menu.current?.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [menuOpen]);

  function closeMenu() {
    navigatingByTab.current = false;
    menuTrigger.current?.focus({ preventScroll: true });
    setMenuOpen(false);
  }

  const correctAnswer = question.correctAnswer;
  const options = (question.options ?? []).filter(option => typeof option === "string");
  const explanation = typeof question.explanation === "string" ? question.explanation.trim() : "";

  return (
    <article aria-labelledby={headingId} className="min-w-0 rounded-xl bg-slate-50 p-3 sm:p-5 lg:p-6">
      <header className="mb-3 flex min-h-11 items-center justify-between gap-3 lg:mb-4">
        <p className="text-sm font-semibold tabular-nums text-us27-muted">Saved question {position + 1} of {total}</p>
        <div ref={menu} className="relative shrink-0"
          onBlur={event => {
            if (navigatingByTab.current && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
          }}
          onKeyDown={event => {
            if (!menuOpen) return;
            navigatingByTab.current = event.key === "Tab";
            if (event.key !== "Escape") return;
            event.preventDefault();
            closeMenu();
          }}>
          <HomeButton ref={menuTrigger} aria-label="Bookmark options" title="Bookmark options"
            aria-controls={menuId} aria-expanded={menuOpen} variant="text" className="!size-11 !p-0"
            onClick={event => {
              event.currentTarget.focus({ preventScroll: true });
              setMenuOpen(value => !value);
            }}>
            <Ellipsis aria-hidden="true" className="size-5" />
          </HomeButton>
          <div id={menuId} hidden={!menuOpen}
            className="absolute right-0 top-full z-10 mt-1 w-48 max-w-[calc(100vw-2.5rem)] rounded-lg border border-us27-line bg-white p-1 shadow-md">
            <button type="button" className={"flex min-h-11 w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-medium text-rose-800 hover:bg-rose-50 " + focus}
              onClick={() => { closeMenu(); onRemove(); }}>
              <BookmarkMinus aria-hidden="true" className="size-4 shrink-0" /> Remove bookmark
            </button>
          </div>
        </div>
      </header>
      <div className="max-w-[72ch] min-w-0">
        <h3 id={headingId} ref={headingRef} tabIndex={-1}
          className={"study-copy scroll-mt-32 whitespace-pre-line rounded-sm text-base font-semibold leading-7 [overflow-wrap:anywhere] sm:text-lg " + focus}>
          {question.questionText}
        </h3>
        <ol aria-label="Answer choices" className="my-4 space-y-2">
          {options.map((option, index) => {
            const correct = revealed && option === correctAnswer;
            return (
              <li key={index} className={"flex min-w-0 items-start gap-3 rounded-lg border px-3 py-2.5 " +
                (correct ? "border-emerald-200 bg-emerald-50" : "border-us27-line bg-white")}>
                <span className={"grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold " +
                  (correct ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-us27-muted")}>
                  {correct ? <Check aria-hidden="true" className="size-4" /> : String.fromCharCode(65 + index)}
                </span>
                <span className="study-copy min-w-0 whitespace-pre-line text-sm leading-relaxed [overflow-wrap:anywhere] sm:text-base">
                  {correct && <span className="sr-only">Correct choice </span>}{option}
                </span>
              </li>
            );
          })}
        </ol>
        {(Boolean(correctAnswer) || Boolean(explanation)) && (
          <HomeButton variant="text" aria-expanded={revealed} aria-controls={answerId} onClick={() => setRevealed(value => !value)}>
            {revealed ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
            {revealed ? "Hide answer" : "Show answer"}
          </HomeButton>
        )}
        <div id={answerId} hidden={!revealed}
          className="mt-3 space-y-3 rounded-lg bg-white p-3 motion-safe:animate-fade-in motion-safe:[animation-duration:180ms] sm:p-4">
          {revealed && <>
            {correctAnswer && <div>
              <h4 className="text-sm font-semibold text-emerald-900">Correct answer</h4>
              <p className="study-copy mt-1 whitespace-pre-line text-sm leading-relaxed [overflow-wrap:anywhere] sm:text-base">{correctAnswer}</p>
            </div>}
            {explanation && <div>
              <h4 className="text-sm font-semibold text-us27-brand">Explanation</h4>
              <p className="study-copy mt-1 whitespace-pre-line text-sm leading-relaxed [overflow-wrap:anywhere] sm:text-base">{explanation}</p>
            </div>}
          </>}
        </div>
      </div>
      {total > 1 && <nav aria-label="Saved question navigation" className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-us27-line pt-3">
        <HomeButton disabled={position === 0} onClick={() => onMove(position - 1)}>
          <ChevronLeft aria-hidden="true" className="size-4" /> Previous
        </HomeButton>
        <HomeButton variant="primary" disabled={position === total - 1} onClick={() => onMove(position + 1)}>
          Next <ChevronRight aria-hidden="true" className="size-4" />
        </HomeButton>
      </nav>}
    </article>
  );
}

export function RemoveBookmarkDialog({ removing, error, onCancel, onConfirm }) {
  const cancelRef = useRef(null);

  return (
    <ResponsiveDialog title="Remove bookmark?" icon={<BookmarkMinus className="size-5" />} initialFocusRef={cancelRef}
      onClose={() => { if (!removing) onCancel(); }}>
      <p className="text-sm leading-relaxed">This question will be removed from your saved list.</p>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-rose-800">{error}</p>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <HomeButton ref={cancelRef} disabled={removing} onClick={onCancel}>Cancel</HomeButton>
        <HomeButton variant="primary" className="!border-rose-800 !bg-rose-800 hover:!bg-rose-900"
          disabled={removing} onClick={onConfirm}>{removing ? "Removing…" : "Remove bookmark"}</HomeButton>
      </div>
    </ResponsiveDialog>
  );
}

BookmarkQuestionReader.propTypes = {
  question: PropTypes.object.isRequired, headingRef: PropTypes.object.isRequired,
  position: PropTypes.number.isRequired, total: PropTypes.number.isRequired,
  onMove: PropTypes.func.isRequired, onRemove: PropTypes.func.isRequired,
};

RemoveBookmarkDialog.propTypes = {
  removing: PropTypes.bool.isRequired, error: PropTypes.string.isRequired,
  onCancel: PropTypes.func.isRequired, onConfirm: PropTypes.func.isRequired,
};

