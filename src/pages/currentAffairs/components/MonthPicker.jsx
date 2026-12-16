import { useEffect, useRef } from "react";
import PropTypes from "prop-types";

const monthFormat = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function shortMonth({ monthKey, title }) {
  const date = new Date(monthKey + "-01T00:00:00Z");
  return Number.isNaN(date.getTime()) ? title : monthFormat.format(date);
}

export default function MonthPicker({ months, selectedMonthKey, onChange, loading }) {
  const rail = useRef(null);
  const selected = useRef(null);

  useEffect(() => {
    const row = rail.current;
    const button = selected.current;
    if (!row || !button) return;

    const revealSelection = () => {
      const viewport = row.getBoundingClientRect();
      const item = button.getBoundingClientRect();
      if (item.left < viewport.left) row.scrollLeft += item.left - viewport.left;
      else if (item.right > viewport.right) row.scrollLeft += item.right - viewport.right;
    };
    revealSelection();
    const resize = new ResizeObserver(revealSelection);
    resize.observe(row);
    return () => resize.disconnect();
  }, [months, selectedMonthKey]);

  if (!months.length) {
    return (
      <p role="status" className="py-2 text-sm text-slate-600">
        {loading ? "Loading months…" : "No months available"}
      </p>
    );
  }

  return (
    <div
      ref={rail}
      role="group"
      aria-label="Current affairs months"
      className="flex min-w-0 items-stretch gap-1 overflow-x-auto overscroll-x-contain border-b border-slate-200 pb-1 [scrollbar-width:thin] sm:gap-2"
    >
      {months.map((month) => {
        const active = month.monthKey === selectedMonthKey;
        return (
          <button
            key={month.monthKey}
            ref={active ? selected : null}
            type="button"
            aria-label={month.title}
            aria-pressed={active}
            disabled={loading}
            onClick={() => !active && onChange(month.monthKey)}
            className={
              "min-h-[44px] shrink-0 whitespace-nowrap rounded-t-md border-b-2 px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-us27-brand disabled:opacity-50 sm:px-4 " +
              (active
                ? "border-us27-brand bg-us27-brand/5 text-us27-brand"
                : "border-transparent text-slate-700 hover:bg-slate-100 hover:text-us27-brand")
            }
          >
            {shortMonth(month)}
          </button>
        );
      })}
    </div>
  );
}

MonthPicker.propTypes = {
  months: PropTypes.arrayOf(
    PropTypes.shape({ monthKey: PropTypes.string.isRequired, title: PropTypes.string.isRequired }),
  ).isRequired,
  selectedMonthKey: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};
