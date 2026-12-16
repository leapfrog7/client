import { ChevronLeft, ChevronRight } from "lucide-react";
import PropTypes from "prop-types";

const stepButton =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 text-sm font-semibold text-us27-brand hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:opacity-40 sm:px-3";

export default function ReaderActions({
  isRead,
  navLoading,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onToggleRead,
  onReadAndNext,
  onClose,
}) {
  const label = hasNext ? "Mark read & next" : isRead ? "Finish reading" : "Mark read";
  const primaryAction = hasNext ? onReadAndNext : isRead ? onClose : onToggleRead;
  return (
    <footer className="sticky bottom-0 z-10 shrink-0 border-t border-slate-200 bg-white pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]">
      <div className="mx-auto max-w-[74ch] min-w-0">
        <div role="group" aria-label="Article navigation" className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] gap-1.5">
          <button type="button" aria-label="Previous article" title="Previous article" onClick={onPrev} disabled={!hasPrev || navLoading} className={stepButton}>
            <ChevronLeft size={18} aria-hidden="true" className="shrink-0" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <button
            type="button"
            disabled={navLoading}
            onClick={primaryAction}
            className="min-h-[44px] min-w-0 rounded-lg bg-us27-brand px-2 py-1.5 text-sm font-semibold leading-tight text-white [overflow-wrap:anywhere] hover:bg-us27-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:opacity-50 sm:px-3"
          >
            {label}
          </button>
          <button type="button" aria-label="Next article" title="Next article" onClick={onNext} disabled={!hasNext || navLoading} className={stepButton}>
            <span className="hidden sm:inline">Next</span>
            <ChevronRight size={18} aria-hidden="true" className="shrink-0" />
          </button>
        </div>
      </div>
    </footer>
  );
}

ReaderActions.propTypes = {
  isRead: PropTypes.bool.isRequired,
  navLoading: PropTypes.bool.isRequired,
  hasPrev: PropTypes.bool.isRequired,
  hasNext: PropTypes.bool.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onToggleRead: PropTypes.func.isRequired,
  onReadAndNext: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
