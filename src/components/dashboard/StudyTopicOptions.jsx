import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Ellipsis, History, RotateCcw } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";

const itemClass = "flex min-h-11 w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm font-medium [overflow-wrap:anywhere] focus-visible:-outline-offset-2 " + focus;

const StudyTopicOptions = forwardRef(function StudyTopicOptions({
  title, historyOpen, historyId, onHistory, onReset, resetDisabled, resetBusy,
}, trigger) {
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);
  const panelId = useId();
  const root = useRef(null);
  const panel = useRef(null);
  const navigatingByTab = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const rect = root.current.getBoundingClientRect();
      const menuHeight = panel.current.offsetHeight + 8;
      const spaceBelow = window.innerHeight - rect.bottom;
      setAbove(spaceBelow < menuHeight && rect.top > spaceBelow);
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true });
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      navigatingByTab.current = false;
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function closeAndFocus() {
    navigatingByTab.current = false;
    trigger.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  return (
    <div ref={root} className="relative col-start-2 row-start-1 justify-self-end lg:col-start-4"
      onBlur={event => {
        if (navigatingByTab.current && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (!open) return;
        navigatingByTab.current = event.key === "Tab";
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        closeAndFocus();
      }}>
      <HomeButton ref={trigger} aria-label={"More options for " + title} title="More options" aria-controls={panelId}
        aria-expanded={open} variant="text"
        className={"!size-[44px] !min-h-[44px] !p-0 scroll-mt-24 aria-expanded:!border-us27-brand/30 " + (open || historyOpen ? "!bg-us27-brand/10" : "")}
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          setOpen(value => !value);
        }}>
        <Ellipsis aria-hidden="true" className="size-[20px]" />
      </HomeButton>
      <div id={panelId} ref={panel} role="group" aria-label={"Options for " + title} hidden={!open}
        className={"absolute right-0 z-30 w-48 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-lg border border-us27-line bg-white p-1 shadow-lg " +
          (above ? "bottom-full mb-1" : "top-full mt-1")}>
        {onHistory && (
          <button type="button" className={itemClass + " text-us27-brand hover:bg-slate-100"}
            aria-controls={historyId} aria-expanded={historyOpen}
            onClick={() => { closeAndFocus(); onHistory(); }}>
            <History aria-hidden="true" className="size-4 shrink-0" />
            {historyOpen ? "Hide History" : "Your History"}
          </button>
        )}
        {onReset && (
          <div className={onHistory ? "mt-1 border-t border-us27-line pt-1" : undefined}>
            <button type="button" className={itemClass + " text-rose-800 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"}
              disabled={resetDisabled} onClick={() => { closeAndFocus(); onReset(); }}>
              <RotateCcw aria-hidden="true" className="size-4 shrink-0" />
              {resetBusy ? "Resetting…" : "Reset Topic"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

StudyTopicOptions.propTypes = {
  title: PropTypes.string.isRequired, historyOpen: PropTypes.bool.isRequired, historyId: PropTypes.string,
  onHistory: PropTypes.func, onReset: PropTypes.func, resetDisabled: PropTypes.bool, resetBusy: PropTypes.bool,
};

export default StudyTopicOptions;
