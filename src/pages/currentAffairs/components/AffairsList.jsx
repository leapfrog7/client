import PropTypes from "prop-types";
import AffairCard from "./AffairCard";

const publishedMonth = /^\d{4}-(0[1-9]|1[0-2])$/;
const formatMonth = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

function monthGroups(items, bookmarkMonths) {
  const grouped = new Map();
  for (const item of items) {
    const month = publishedMonth.test(item.monthKey)
      ? item.monthKey
      : bookmarkMonths.get(item._id);
    const key = publishedMonth.test(month) ? month : "";
    const group = grouped.get(key) ?? [];
    group.push(item);
    grouped.set(key, group);
  }
  return [...grouped].sort(([first], [second]) => second.localeCompare(first));
}

export default function AffairsList({
  items,
  onOpen,
  bookmarkIds,
  bookmarkMonths,
  onToggleBookmark,
  marks,
  onToggleRead,
  disabled,
  bookmarkDisabled,
}) {
  function renderItem(item) {
    return (
      <AffairCard
        key={item._id}
        item={item}
        onOpen={onOpen}
        isBookmarked={bookmarkIds.has(item._id)}
        onBookmark={onToggleBookmark}
        isRead={!!marks[item._id]?.read}
        onToggleRead={onToggleRead}
        disabled={disabled}
        bookmarkDisabled={bookmarkDisabled}
      />
    );
  }

  if (!bookmarkMonths) return <div className="min-w-0">{items.map(renderItem)}</div>;

  return (
    <div className="min-w-0 space-y-3 sm:space-y-4">
      {monthGroups(items, bookmarkMonths).map(([month, articles]) => {
        const label = month ? formatMonth.format(new Date(month + "-01T00:00:00Z")) : "Month unavailable";
        return (
          <section key={month} aria-label={label} className="min-w-0">
            <h2 className="rounded-t-md border-l-2 border-us27-accent bg-us27-accent/15 px-3 py-1.5 text-xs font-semibold text-us27-brand sm:text-sm">
              {label}
            </h2>
            {articles.map(renderItem)}
          </section>
        );
      })}
    </div>
  );
}

AffairsList.propTypes = {
  items: PropTypes.array.isRequired,
  onOpen: PropTypes.func.isRequired,
  bookmarkIds: PropTypes.instanceOf(Set).isRequired,
  bookmarkMonths: PropTypes.instanceOf(Map),
  onToggleBookmark: PropTypes.func.isRequired,
  marks: PropTypes.object.isRequired,
  onToggleRead: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  bookmarkDisabled: PropTypes.bool,
};
