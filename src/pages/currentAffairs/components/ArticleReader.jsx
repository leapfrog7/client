import { useId, useLayoutEffect, useRef } from "react";
import { ArrowLeft, Bookmark, CircleCheck, CloudOff, Type } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../../../components/homepage/HomeControls";
import StudyTextSizeControl from "../../../components/study/StudyTextSizeControl";
import ReaderContent from "./ReaderContent";
import ReaderActions from "./ReaderActions";

const iconAction =
  "inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold text-us27-brand hover:bg-us27-brand/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:opacity-50";

function ReaderSyncNotice({ phase, persistent, canSync, onSync }) {
  if (phase === "synced" || (persistent && phase !== "offline" && phase !== "error")) return null;
  const offline = phase === "offline";
  const label = phase === "error" ? "Retry sync" : "Sync now";
  const message = !persistent
    ? "This browser could not save your progress. Keep this page open until it syncs."
    : offline
      ? "Offline. Reading changes will sync when you reconnect."
      : "Account sync could not finish. Your changes are saved on this device.";

  return (
    <div className="mb-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs text-amber-950 sm:mb-3 sm:px-3 sm:py-2 sm:text-sm">
      <p role="status" className="flex min-w-0 flex-1 basis-24 items-center gap-1.5 [overflow-wrap:anywhere]">
        <CloudOff size={15} className="shrink-0" aria-hidden="true" />
        {persistent && phase === "error" ? (
          <span><span className="sr-only sm:not-sr-only">Account sync could not finish. </span>Saved on this device.</span>
        ) : message}
      </p>
      {!offline && <HomeButton onClick={onSync} disabled={!canSync} className="!px-2 !text-xs sm:!text-sm">{label}</HomeButton>}
    </div>
  );
}

const syncProps = {
  phase: PropTypes.string.isRequired,
  persistent: PropTypes.bool.isRequired,
  canSync: PropTypes.bool.isRequired,
  onSync: PropTypes.func.isRequired,
};

ReaderSyncNotice.propTypes = syncProps;

export default function ArticleReader({
  item,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  currentGlobalIndex,
  totalItems,
  navLoading,
  navigationLocked = false,
  isRead,
  sync,
  onToggleRead,
  onReadAndNext,
  isBookmarked,
  bookmarkDisabled,
  bookmarkBusy,
  bookmarkError,
  onToggleBookmark,
  onReloadBookmarks,
  savedSet,
  setLabel,
  navError,
  onRetryNavigation,
  onClose,
}) {
  const reader = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const section = reader.current;
    section?.scrollIntoView({ block: "start", behavior: "instant" });
    if (!section?.contains(document.activeElement)) {
      document.getElementById(titleId)?.focus({ preventScroll: true });
    }
  }, [item._id, titleId]);

  function onKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      const preferences = event.target.closest("details[open]");
      if (preferences) {
        preferences.open = false;
        preferences.querySelector("summary")?.focus();
      } else onClose();
      return;
    }

    if (
      navLoading || navigationLocked ||
      event.repeat ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.target.closest("input,select,textarea,summary,a[href],[contenteditable=true]") ||
      !window.getSelection()?.isCollapsed
    ) return;

    if (event.key === "ArrowLeft" && hasPrev) {
      event.preventDefault();
      onPrev();
    }
    if (event.key === "ArrowRight" && hasNext) {
      event.preventDefault();
      onNext();
    }
  }

  return (
    <section
      ref={reader}
      aria-label="Article reader"
      onKeyDown={onKeyDown}
      className="flex min-h-[100dvh] min-w-0 flex-col bg-white lg:min-h-0"
    >
      <header className="sticky top-0 z-20 shrink-0 border-b border-slate-200 bg-white py-1 pt-[max(0.25rem,env(safe-area-inset-top,0px))] lg:pt-1">
        <div className="mx-auto flex max-w-[74ch] min-w-0 flex-wrap items-center justify-between gap-x-2">
          <button type="button" aria-label="Back to articles" title="Back to articles" onClick={onClose} className={iconAction + " -ml-1.5"}>
            <ArrowLeft size={17} aria-hidden="true" />
            <span className="hidden sm:inline">Back to articles</span>
          </button>
          <p role="status" aria-live="polite" className="min-w-0 flex-1 text-center text-xs font-medium tabular-nums text-slate-600">
            {setLabel && <span className="mr-2 hidden sm:inline">{setLabel}</span>}
            {currentGlobalIndex >= 0 && totalItems > 0 && (
              <span>{currentGlobalIndex + 1} of {totalItems}</span>
            )}
            <span className="sr-only">{item.title}</span>
          </p>
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
              title={isBookmarked ? "Remove bookmark" : "Save article"}
              aria-pressed={isBookmarked}
              disabled={bookmarkDisabled || navLoading}
              onClick={onToggleBookmark}
              className={iconAction}
            >
              <Bookmark size={17} aria-hidden="true" className={isBookmarked ? "fill-current" : ""} />
              <span className="hidden sm:inline">{bookmarkBusy ? "Saving…" : isBookmarked ? "Saved" : "Save"}</span>
            </button>
            <details className="group relative">
              <summary
                aria-label="Reading text size"
                title="Reading text size"
                className={iconAction + " cursor-pointer list-none group-open:bg-us27-brand/5 [&::-webkit-details-marker]:hidden"}
              >
                <Type size={18} aria-hidden="true" />
              </summary>
              <div className="absolute right-0 top-full mt-1 rounded-lg border border-slate-200 bg-white p-2 shadow-lg [&_select]:min-h-[44px]">
                <StudyTextSizeControl />
              </div>
            </details>
          </div>
        </div>
      </header>

      <div aria-busy={navLoading} className="mx-auto w-full max-w-[74ch] min-w-0 flex-1 pb-5 pt-4 sm:pt-6">
        {bookmarkError && (
          <div role="alert" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
            <p>{bookmarkError}</p>
            <button type="button" onClick={onReloadBookmarks} disabled={bookmarkBusy} className={iconAction}>
              Reload bookmarks
            </button>
          </div>
        )}
        {navError && (
          <div role="alert" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
            <p>{navError}</p>
            <button type="button" onClick={onRetryNavigation} disabled={navLoading} className={iconAction}>
              Retry navigation
            </button>
          </div>
        )}
        {navLoading && <p role="status" className="mb-3 text-sm text-slate-600">Loading article…</p>}
        {savedSet && !isBookmarked && !bookmarkBusy && (
          <p role="status" className="mb-3 text-xs leading-5 text-slate-600">
            Removed from Saved. The articles in this session keep their order.
          </p>
        )}
        <ReaderSyncNotice {...sync} />
        <ReaderContent key={item._id} item={item} titleId={titleId}>
          <span role="status" className={"inline-flex items-center gap-1 " + (isRead ? "font-medium text-emerald-800" : "")}>
            {isRead && <CircleCheck size={14} className="shrink-0" aria-hidden="true" />}
            {isRead ? "Marked read" : "Unread"}
          </span>
          {(hasNext || isRead) && (
            <HomeButton variant="text" onClick={onToggleRead} disabled={navLoading}
              className={"!min-h-[44px] !px-2 !text-xs " + (isRead ? "" : "hidden sm:inline-flex")}>
              {isRead ? "Mark unread" : "Mark read"}
            </HomeButton>
          )}
        </ReaderContent>
      </div>

      <ReaderActions
        isRead={isRead}
        navLoading={navLoading || navigationLocked}
        hasPrev={hasPrev}
        hasNext={hasNext}
        onPrev={onPrev}
        onNext={onNext}
        onToggleRead={onToggleRead}
        onReadAndNext={onReadAndNext}
        onClose={onClose}
      />
    </section>
  );
}

ArticleReader.propTypes = {
  item: PropTypes.object.isRequired,
  hasPrev: PropTypes.bool.isRequired,
  hasNext: PropTypes.bool.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  currentGlobalIndex: PropTypes.number.isRequired,
  totalItems: PropTypes.number.isRequired,
  navLoading: PropTypes.bool.isRequired,
  navigationLocked: PropTypes.bool,
  isRead: PropTypes.bool.isRequired,
  sync: PropTypes.shape(syncProps).isRequired,
  onToggleRead: PropTypes.func.isRequired,
  onReadAndNext: PropTypes.func.isRequired,
  isBookmarked: PropTypes.bool.isRequired,
  bookmarkDisabled: PropTypes.bool.isRequired,
  bookmarkBusy: PropTypes.bool.isRequired,
  bookmarkError: PropTypes.string,
  onToggleBookmark: PropTypes.func.isRequired,
  onReloadBookmarks: PropTypes.func.isRequired,
  savedSet: PropTypes.bool,
  setLabel: PropTypes.string,
  navError: PropTypes.string,
  onRetryNavigation: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
