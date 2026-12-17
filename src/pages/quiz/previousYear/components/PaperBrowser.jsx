import { CalendarDays } from "lucide-react";
import PropTypes from "prop-types";
import PaperActions from "./PaperActions";
import { action, focus } from "../../../../components/navigation/ui";
import { formatRemainingTimeCompact } from "../utils/time";

const select = "mt-1 block min-h-11 w-full rounded-md border border-us27-line bg-white px-2 py-1.5 text-sm font-medium text-us27-brand " + focus;

function PaperRow({ paper, pending, onStart, onResume, onViewResult, onResetTimer }) {
  const saved = paper.sessionStatus === "in_progress";
  const label = paper.year + " · " + paper.paperType;
  const status = saved ? "In progress" : paper.hasLatestResult ? "Completed" : "Not started";
  const color = saved ? "text-amber-800" : paper.hasLatestResult ? "text-emerald-800" : "text-us27-muted";
  return (
    <li className="flex min-w-0 flex-wrap items-center justify-between gap-2 px-2 py-2.5 md:grid md:gap-3 md:px-3 md:py-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-5">
      <div className="min-w-0 md:flex md:flex-wrap md:items-baseline md:gap-x-5">
        <h4 className="text-sm font-semibold text-us27-brand sm:text-base md:min-w-24">
          <span className="sr-only">{paper.year} · </span>{paper.paperType}
        </h4>
        <p className={"text-xs font-medium tabular-nums sm:text-sm " + color}>
          {status}
          {saved && paper.remainingTime != null && (
            <span className="block md:inline">
              <span className="hidden md:inline"> · </span>{formatRemainingTimeCompact(paper.remainingTime)} left
            </span>
          )}
        </p>
      </div>
      <PaperActions paper={paper} suffix={" " + label} opening={pending?.operation === "open"}
        resetting={pending?.operation === "reset"} onOpen={() => saved ? onResume(paper) : onStart(paper)}
        onReview={() => onViewResult(paper)}
        onReset={() => {
          if (window.confirm("Reset the unfinished attempt for " + label + "? Submitted results will be kept.")) {
            onResetTimer(paper._id);
          }
        }} />
    </li>
  );
}

const pendingType = PropTypes.shape({ id: PropTypes.string.isRequired, operation: PropTypes.oneOf(["open", "reset"]).isRequired });
const rowProps = {
  onStart: PropTypes.func.isRequired,
  onResume: PropTypes.func.isRequired,
  onResetTimer: PropTypes.func.isRequired,
  onViewResult: PropTypes.func.isRequired,
};
PaperRow.propTypes = { ...rowProps, paper: PropTypes.object.isRequired, pending: pendingType };

function PapersByYear({ papers, renderRow }) {
  const groups = new Map();
  for (const paper of papers) {
    if (!groups.has(paper.year)) groups.set(paper.year, []);
    groups.get(paper.year).push(paper);
  }
  return (
    <div className="mt-2 space-y-3">
      {Array.from(groups, ([year, items]) => (
        <section key={year} aria-label={"Exam year " + year}>
          <h3 className="flex items-center gap-2 rounded-md border-l-4 border-us27-accent bg-us27-accent/20 px-2 py-1.5 text-base font-bold tabular-nums text-us27-brand sm:text-lg">
            <CalendarDays size={16} aria-hidden="true" />
            {year}
          </h3>
          <ul className="divide-y divide-slate-200">{items.map(renderRow)}</ul>
        </section>
      ))}
    </div>
  );
}

PapersByYear.propTypes = { papers: PropTypes.array.isRequired, renderRow: PropTypes.func.isRequired };

export default function PaperBrowser({ papers, pending, filters, onFilter, ...handlers }) {
  const { year, paperType } = filters;
  const visible = papers.filter(paper => !paper.isHidden);
  const savedHidden = papers.filter(paper => paper.isHidden);
  const years = [...new Set(visible.map(paper => paper.year))];
  const paperTypes = [...new Set(visible.map(paper => paper.paperType))].sort();
  const selectedYear = years.includes(year) ? year : "";
  const selectedType = paperTypes.includes(paperType) ? paperType : "";
  const matching = visible.filter(paper =>
    (!selectedYear || paper.year === selectedYear) && (!selectedType || paper.paperType === selectedType)
  );
  const row = paper => <PaperRow key={paper._id} paper={paper} pending={paper._id === pending?.id ? pending : null} {...handlers} />;

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:max-w-md sm:gap-3">
        <div className="min-w-0">
          <label htmlFor="pyq-full-year" className="text-sm font-semibold text-us27-muted">Exam year</label>
          <select id="pyq-full-year" className={select} value={selectedYear} onChange={e => onFilter({ ...filters, year: e.target.value })}>
            <option value="">All years</option>
            {years.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor="pyq-full-paper" className="text-sm font-semibold text-us27-muted">Paper</label>
          <select id="pyq-full-paper" className={select} value={selectedType} onChange={e => onFilter({ ...filters, paperType: e.target.value })}>
            <option value="">Both papers</option>
            {paperTypes.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
      </div>

      <section aria-label="Available papers">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <p role="status" className="text-sm font-semibold text-us27-muted">
            {matching.length === visible.length
              ? visible.length + (visible.length === 1 ? " paper available" : " papers available")
              : matching.length + " of " + visible.length + " papers"}
          </p>
          {(selectedYear || selectedType) && (
            <button type="button" className={action + " " + focus + " text-us27-brand hover:bg-slate-100 sm:text-sm"}
              onClick={() => onFilter({ year: "", paperType: "" })}>
              Clear filters
            </button>
          )}
        </div>
        {matching.length > 0 ? <PapersByYear papers={matching} renderRow={row} /> : (
          <p className="py-4 text-sm text-us27-muted">
            {visible.length ? "No papers match these filters. Try another year or paper." : "No papers are available to start."}
          </p>
        )}
      </section>

      {savedHidden.length > 0 && (
        <section aria-labelledby="pyq-saved-papers" className="border-t border-us27-line pt-4">
          <h2 id="pyq-saved-papers" className="text-lg font-semibold text-us27-brand">Saved work from unavailable papers</h2>
          <p className="mt-1 text-sm text-us27-muted">Resume an unfinished attempt or open a saved result.</p>
          <PapersByYear papers={savedHidden} renderRow={row} />
        </section>
      )}
    </div>
  );
}

PaperBrowser.propTypes = { ...rowProps, papers: PropTypes.array.isRequired, pending: pendingType,
  filters: PropTypes.shape({ year: PropTypes.string.isRequired, paperType: PropTypes.string.isRequired }).isRequired,
  onFilter: PropTypes.func.isRequired,
};
