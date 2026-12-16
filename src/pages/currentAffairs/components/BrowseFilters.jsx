import { useCallback, useEffect, useRef } from "react";
import { Flag, SlidersHorizontal } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../../../components/homepage/HomeControls";
import FiltersBar from "./FiltersBar";
import ReadingFilter from "./ReadingFilter";

export default function BrowseFilters({
  triggerRef, saved, type, onTypeChange, readMode, onReadModeChange, revisionAvailable,
  priorityAvailable, priority, onPriorityChange,
}) {
  const disclosure = useRef(null);
  const highPriority = priorityAvailable && priority === "HIGH";
  const activeCount = Number(!saved && !!type) + Number(revisionAvailable && readMode !== "all") + Number(highPriority);

  const close = useCallback(() => {
    if (!disclosure.current?.open) return;
    disclosure.current.open = false;
    triggerRef.current?.focus({ preventScroll: true });
  }, [triggerRef]);

  useEffect(() => {
    const dismiss = (event) => {
      const node = disclosure.current;
      if (node?.open && !node.contains(event.target)) node.open = false;
    };
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.key !== "Escape" ||
          !disclosure.current?.open || !disclosure.current.getClientRects().length) return;
      event.preventDefault();
      close();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [close]);

  if (saved && !revisionAvailable) return null;

  return (
    <details
      ref={disclosure}
      className="group relative shrink-0"
    >
      <summary
        ref={triggerRef}
        aria-label={activeCount ? "Filters, " + activeCount + " active" : "Filters"}
        className={
          "relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer list-none items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold text-us27-brand hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand group-open:bg-us27-brand/5 [&::-webkit-details-marker]:hidden sm:px-3 " +
          (activeCount ? "bg-us27-brand/5" : "")
        }
      >
        <SlidersHorizontal size={17} aria-hidden="true" />
        <span className="hidden sm:inline">Filters</span>
        {!!activeCount && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-us27-brand sm:static sm:size-auto sm:bg-transparent"
          >
            <span className="hidden sm:inline">{activeCount}</span>
          </span>
        )}
      </summary>
      <div className="absolute right-0 top-full z-20 mt-1 grid max-h-[min(26rem,60dvh)] w-[min(20rem,calc(100vw-1.5rem))] gap-2 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
        {!saved && <FiltersBar selectedType={type} onTypeChange={onTypeChange} />}
        <ReadingFilter value={readMode} onChange={onReadModeChange} available={revisionAvailable} />
        {priorityAvailable && (
          <div role="group" aria-label="Article priority" className="min-w-0">
            <p className="mb-1 text-xs font-medium text-slate-600">Priority</p>
            <HomeButton variant={highPriority ? "text" : "secondary"} aria-pressed={highPriority}
              className="!gap-1.5 !px-2.5 !text-sm"
              onClick={() => onPriorityChange(highPriority ? "" : "HIGH")}>
              <Flag size={15} aria-hidden="true" className="shrink-0" /> High priority only
            </HomeButton>
          </div>
        )}
        <HomeButton variant="text" onClick={close} className="justify-self-end !text-sm sm:hidden">Done</HomeButton>
      </div>
    </details>
  );
}

BrowseFilters.propTypes = {
  triggerRef: PropTypes.object.isRequired,
  saved: PropTypes.bool.isRequired,
  type: PropTypes.string.isRequired,
  onTypeChange: PropTypes.func.isRequired,
  readMode: PropTypes.string.isRequired,
  onReadModeChange: PropTypes.func.isRequired,
  revisionAvailable: PropTypes.bool.isRequired,
  priorityAvailable: PropTypes.bool.isRequired,
  priority: PropTypes.string.isRequired,
  onPriorityChange: PropTypes.func.isRequired,
};
