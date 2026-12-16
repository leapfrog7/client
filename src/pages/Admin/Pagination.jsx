import PropTypes from "prop-types";

export default function Pagination({
  entriesPerPage,
  totalEntries,
  paginate,
  currentPage,
}) {
  const pages = Math.max(1, Math.ceil(totalEntries / entriesPerPage)),
    page = Math.min(pages, Math.max(1, currentPage));
  if (pages <= 1) return null;
  const start = Math.max(1, Math.min(page - 1, pages - 2)),
    numbers = Array.from({ length: Math.min(3, pages) }, (_, i) => start + i);
  const button =
    "min-h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40";
  return (
    <nav
      aria-label="Pagination"
      className="mt-4 flex flex-wrap items-center justify-between gap-2"
    >
      <span className="text-[11px] text-slate-500">
        Page {page} of {pages} · {totalEntries} items
      </span>
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => paginate(page - 1)}
          className={button}
        >
          Previous
        </button>
        {start > 1 && (
          <button
            type="button"
            onClick={() => paginate(1)}
            className={button}
            aria-label="First page"
          >
            1…
          </button>
        )}
        {numbers.map((number) => (
          <button
            key={number}
            type="button"
            aria-label={"Page " + number}
            aria-current={page === number ? "page" : undefined}
            onClick={() => paginate(number)}
            className={
              button +
              (page === number
                ? " !border-indigo-700 !bg-indigo-700 !text-white"
                : "")
            }
          >
            {number}
          </button>
        ))}
        {start + numbers.length - 1 < pages && (
          <button
            type="button"
            onClick={() => paginate(pages)}
            className={button}
            aria-label="Last page"
          >
            …{pages}
          </button>
        )}
        <button
          type="button"
          disabled={page === pages}
          onClick={() => paginate(page + 1)}
          className={button}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
Pagination.propTypes = {
  entriesPerPage: PropTypes.number.isRequired,
  totalEntries: PropTypes.number.isRequired,
  paginate: PropTypes.func.isRequired,
  currentPage: PropTypes.number.isRequired,
};
