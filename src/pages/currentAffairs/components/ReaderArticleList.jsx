import { useEffect, useRef } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../../../components/homepage/HomeControls";
import { formatDate } from "../utils/formatDate";

const number = new Intl.NumberFormat("en-IN");
const pagerButton = "min-w-0 !gap-1.5 !px-2 !text-sm";

export default function ReaderArticleList({
  items, pagination, scope, articleId, title, marks, onSelect, onPageChange, busy, error,
}) {
  const { page, limit, total, hasMore } = pagination;
  const start = (page - 1) * limit;
  const viewport = useRef(null);
  const selected = useRef(null);
  const lastPage = useRef(page);
  useEffect(() => {
    const list = viewport.current;
    const row = selected.current;
    if (!list || !list.clientHeight) return;
    if (lastPage.current !== page) list.scrollTop = 0;
    lastPage.current = page;
    if (!row) return;
    const bounds = list.getBoundingClientRect();
    const item = row.getBoundingClientRect();
    if (item.top < bounds.top) list.scrollTop += item.top - bounds.top;
    else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom;
  }, [articleId, items, page]);

  return (
    <aside
      aria-label="Article list"
      className="hidden min-w-0 overflow-hidden border-r border-slate-200 pr-2.5 lg:sticky lg:top-0 lg:flex lg:max-h-[100dvh] lg:flex-col lg:self-start"
    >
      <header className="shrink-0 border-b border-slate-200 px-2 py-2.5">
        <h2 className="break-words text-sm font-semibold text-us27-brand">{title || "Articles"}</h2>
        <p className="mt-0.5 text-xs text-us27-muted [overflow-wrap:anywhere]">
          <span className="font-semibold tabular-nums">{number.format(total)} {total === 1 ? "article" : "articles"}</span>
          {scope && " · " + scope}
        </p>
      </header>
      <ol ref={viewport} start={start + 1} aria-busy={busy}
        className="min-h-0 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]">
        {items.map((item) => {
          const active = item._id === articleId;
          return (
            <li key={item._id} className="border-b border-slate-100 last:border-b-0">
              <button
                ref={active ? selected : null}
                type="button"
                aria-current={active ? "true" : undefined}
                disabled={busy}
                onClick={() => !active && onSelect(item)}
                className={
                  "flex min-h-[44px] w-full min-w-0 items-start justify-between gap-1.5 rounded-md border-l-[3px] px-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-us27-brand disabled:opacity-60 " +
                  (active
                    ? "border-us27-brand bg-us27-brand/5 text-us27-brand"
                    : "border-transparent text-slate-800 hover:bg-slate-50")
                }
              >
                <span className="min-w-0">
                  <span className="block break-words text-sm font-medium leading-snug [overflow-wrap:anywhere]">{item.title}</span>
                  {item.date && <time dateTime={item.date} className="mt-0.5 block text-xs text-slate-600">{formatDate(item.date)}</time>}
                </span>
                {marks[item._id]?.read && <Check size={15} aria-label="Read" className="mt-0.5 shrink-0 text-emerald-700" />}
              </button>
            </li>
          );
        })}
      </ol>
      {(page > 1 || hasMore) && (
        <nav aria-label="Article list pages" className="shrink-0 space-y-1.5 border-t border-slate-200 bg-white px-2 pb-2 pt-2.5">
          <p role="status" className="text-xs tabular-nums text-us27-muted">
            {busy ? "Loading articles…" : `Showing ${number.format(start + 1)}–${number.format(Math.min(start + limit, total))} of ${number.format(total)}`}
          </p>
          {error && <p role="alert" className="text-xs text-amber-900">{error}</p>}
          <div className="grid min-w-0 grid-cols-2 gap-2">
            <HomeButton aria-label="Previous article list page" className={pagerButton}
              disabled={busy || page <= 1} onClick={() => onPageChange(page - 1)}>
              <ChevronLeft size={16} className="shrink-0" aria-hidden="true" /> Previous
            </HomeButton>
            <HomeButton aria-label="Next article list page" className={pagerButton}
              disabled={busy || !hasMore} onClick={() => onPageChange(page + 1)}>
              Next <ChevronRight size={16} className="shrink-0" aria-hidden="true" />
            </HomeButton>
          </div>
        </nav>
      )}
    </aside>
  );
}

ReaderArticleList.propTypes = {
  items: PropTypes.array.isRequired,
  articleId: PropTypes.string.isRequired,
  title: PropTypes.string,
  marks: PropTypes.object.isRequired,
  onSelect: PropTypes.func.isRequired,
  busy: PropTypes.bool.isRequired,
  error: PropTypes.string,
  scope: PropTypes.string,
  onPageChange: PropTypes.func.isRequired,
  pagination: PropTypes.shape({ page: PropTypes.number.isRequired, limit: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired, hasMore: PropTypes.bool.isRequired }).isRequired,
};
