import { useId } from "react";
import PropTypes from "prop-types";
import { Bookmark, Check, CircleCheck } from "lucide-react";
import { formatDate } from "../utils/formatDate";

const rowAction =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:opacity-50 sm:px-3 ";

export default function AffairCard({
  item,
  onOpen,
  onBookmark,
  isBookmarked,
  isRead,
  onToggleRead,
  disabled = false,
  bookmarkDisabled = false,
}) {
  const readStatus = useId();
  const source =
    item.type === "GOVT_SCHEME" ? "Govt Scheme" : item.type === "MISC" ? "Misc" : item.type || "Misc";
  return (
    <article
      data-article-id={item._id}
      aria-label={item.title}
      className="flex min-w-0 items-start gap-1 border-b border-slate-200 py-1.5 sm:items-center sm:gap-3 sm:py-2"
    >
      <h3 className="min-w-0 flex-1">
        <button
          type="button"
          disabled={disabled}
          onClick={(event) => onOpen(item, event.currentTarget)}
          aria-label={"Open: " + item.title}
          aria-describedby={isRead ? readStatus : undefined}
          className="block min-h-[44px] w-full min-w-0 rounded-lg py-1.5 text-left hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:cursor-wait"
        >
          <span className="block break-words text-sm font-semibold leading-snug text-us27-brand [overflow-wrap:anywhere] sm:text-base">
            {item.title}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs leading-5 text-slate-600">
            {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
            <span>{source}</span>
            {item.priority === "HIGH" && <span className="font-medium text-amber-800">High priority</span>}
            {isRead && <span id={readStatus} className="inline-flex items-center gap-1 font-medium text-emerald-800 sm:sr-only">
              <CircleCheck size={13} className="shrink-0" aria-hidden="true" /> Read
            </span>}
          </span>
        </button>
      </h3>
      <div className="flex shrink-0 items-center">
        <div className="hidden sm:block">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onToggleRead(item)}
            aria-pressed={isRead}
            aria-label={isRead ? "Mark unread" : "Mark read"}
            title={isRead ? "Mark unread" : "Mark read"}
            className={rowAction + (isRead ? "text-emerald-700" : "text-slate-600")}
          >
            {isRead ? <CircleCheck size={17} aria-hidden="true" /> : <Check size={17} aria-hidden="true" />}
            <span className="hidden sm:inline">{isRead ? "Read" : "Mark read"}</span>
          </button>
        </div>
        <button
          type="button"
          disabled={disabled || bookmarkDisabled}
          onClick={() => onBookmark(item)}
          aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
          aria-pressed={isBookmarked}
          title={isBookmarked ? "Remove bookmark" : "Save article"}
          className={rowAction + (isBookmarked ? "text-us27-brand" : "text-slate-600")}
        >
          <Bookmark size={17} aria-hidden="true" className={isBookmarked ? "fill-current" : ""} />
          <span className="hidden sm:inline">{isBookmarked ? "Saved" : "Save"}</span>
        </button>
      </div>
    </article>
  );
}

AffairCard.propTypes = {
  item: PropTypes.object.isRequired,
  onOpen: PropTypes.func.isRequired,
  onBookmark: PropTypes.func.isRequired,
  isBookmarked: PropTypes.bool,
  isRead: PropTypes.bool,
  onToggleRead: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  bookmarkDisabled: PropTypes.bool,
};
