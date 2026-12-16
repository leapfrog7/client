import { BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import PropTypes from "prop-types";

const syncLabels = {
  synced: "Synced to your account",
  syncing: "Syncing…",
  offline: "Offline",
  error: "Sync needs attention",
};

export default function ReadingSummary({
  readCount,
  counts,
  last,
  lastMonth,
  phase,
  persistent,
  error,
  pending,
  canSync,
  onSync,
  onContinue,
  continueDisabled,
}) {
  const warning = phase === "offline" || phase === "error" || !persistent;
  const status = syncLabels[phase] ?? (persistent ? "Saved on this device" : "Temporary progress");
  const detail =
    phase === "synced"
      ? "Available on your other devices."
      : phase === "syncing"
        ? "Sending pending changes to your account."
        : !persistent
          ? "Progress stays available for this visit until it can sync to your account."
          : phase === "error"
            ? error
            : phase === "offline"
              ? "Your changes will sync when you are online."
              : "Progress syncs to your account in batches about once a minute.";

  return (
    <section
      aria-label="Reading progress"
      className="min-w-0 border-b border-slate-200 py-1.5 lg:flex lg:items-start lg:justify-between lg:gap-4"
    >
      {last && (
        <button
          type="button"
          aria-label="Continue reading"
          disabled={continueDisabled}
          onClick={onContinue}
          className="flex min-h-[44px] w-full min-w-0 items-center gap-2.5 rounded-lg bg-us27-brand/5 px-2.5 py-1.5 text-left text-us27-brand hover:bg-us27-brand/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:opacity-50 lg:w-auto lg:max-w-[55%]"
        >
          <BookOpen size={17} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold">Continue reading</span>
            <span className="block truncate text-sm leading-5 text-slate-700">
              {last.title}
              {lastMonth && <span className="text-slate-500"> · {lastMonth}</span>}
            </span>
          </span>
          <ChevronRight size={16} aria-hidden="true" className="shrink-0" />
        </button>
      )}
      <details className="group min-w-0 lg:max-w-[28rem]">
        <summary className="flex min-h-[44px] min-w-0 cursor-pointer list-none flex-wrap items-center justify-between gap-x-3 rounded-lg px-1 py-1 text-xs leading-5 text-slate-600 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand [&::-webkit-details-marker]:hidden lg:justify-start">
          <span className="min-w-0">
            {counts === null
              ? "Checking articles…"
              : counts
                ? <><strong className="font-semibold text-slate-800">{counts.read}</strong> read · <strong className="font-semibold text-slate-800">{counts.unread}</strong> unread</>
                : <><strong className="font-semibold text-slate-800">{readCount}</strong> read</>}
          </span>
          <span className={"flex min-w-0 items-center gap-1 " + (warning ? "text-amber-800" : "")}>
            <span role="status" aria-live="polite">{status}</span>
            <ChevronDown size={14} aria-hidden="true" className="shrink-0 group-open:rotate-180" />
          </span>
        </summary>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 px-1 pb-1 text-xs leading-5 text-slate-600">
          <p>{detail}</p>
          {(pending || phase === "error") && (
            <button
              type="button"
              onClick={onSync}
              disabled={!canSync}
              className="min-h-[44px] rounded-md px-2 font-semibold text-us27-brand hover:bg-us27-brand/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:opacity-50"
            >
              {phase === "error" ? "Retry sync" : "Sync now"}
            </button>
          )}
        </div>
      </details>
    </section>
  );
}

ReadingSummary.propTypes = {
  readCount: PropTypes.number.isRequired,
  counts: PropTypes.object,
  last: PropTypes.object,
  lastMonth: PropTypes.string,
  phase: PropTypes.string.isRequired,
  persistent: PropTypes.bool.isRequired,
  error: PropTypes.string,
  pending: PropTypes.bool.isRequired,
  canSync: PropTypes.bool.isRequired,
  onSync: PropTypes.func.isRequired,
  onContinue: PropTypes.func.isRequired,
  continueDisabled: PropTypes.bool.isRequired,
};
