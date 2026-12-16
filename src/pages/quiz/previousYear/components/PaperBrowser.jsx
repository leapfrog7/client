import PropTypes from "prop-types";
import { Play } from "lucide-react";
import { action, focus } from "../../../../components/navigation/ui";
import { formatRemainingTimeCompact } from "../utils/time";

const primary = action + " " + focus + " bg-us27-brand text-white hover:bg-us27-brand/90 disabled:opacity-60 sm:text-sm";
const secondary = action + " " + focus + " bg-slate-100 text-us27-brand hover:bg-slate-200 disabled:opacity-60 sm:text-sm";
const select = "mt-1 block min-h-11 w-full rounded-md border border-us27-line bg-white px-2 py-1.5 text-sm font-medium text-us27-brand " + focus;

function PaperRow({ paper, pendingLabel, onStart, onResume, onViewResult, onResetTimer }) {
  const saved = paper.sessionStatus === "in_progress";
  const label = paper.year + " · " + paper.paperType;
  const showPrimary = saved || !paper.isHidden;
  return (
    <li className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 py-2.5 sm:gap-x-4">
      <div className="min-w-0">
        <h3 className="break-words text-base font-semibold leading-tight text-us27-brand">{label}</h3>
        {saved && (
          <p className="mt-1 text-sm leading-snug text-us27-muted">
            In progress{paper.remainingTime != null && " · " + formatRemainingTimeCompact(paper.remainingTime) + " left"}
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end">
        {showPrimary && (
          <button type="button" onClick={() => saved ? onResume(paper) : onStart(paper)} className={primary}>
            <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
            {pendingLabel || (saved ? "Resume paper" : paper.hasLatestResult ? "Retake paper" : "Start paper")}
            <span className="sr-only"> {label}</span>
          </button>
        )}
        {paper.hasLatestResult && (
          <button type="button" onClick={() => onViewResult(paper)} className={secondary}>
            Last score<span className="sr-only"> {label}</span>
          </button>
        )}
        {saved && !paper.isHidden && (
          <button type="button"
            className={action + " " + focus + " text-us27-muted hover:bg-slate-100 sm:text-sm"}
            onClick={() => {
              if (window.confirm("Reset the unfinished attempt for " + label + "? Submitted results will be kept.")) {
                onResetTimer(paper._id);
              }
            }}>
            Reset attempt<span className="sr-only"> {label}</span>
          </button>
        )}
      </div>
    </li>
  );
}

const rowProps = {
  onStart: PropTypes.func.isRequired,
  onResume: PropTypes.func.isRequired,
  onResetTimer: PropTypes.func.isRequired,
  onViewResult: PropTypes.func.isRequired,
};
PaperRow.propTypes = { ...rowProps, paper: PropTypes.object.isRequired, pendingLabel: PropTypes.string };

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
  const row = paper => <PaperRow key={paper._id} paper={paper} pendingLabel={paper._id === pending?.id ? pending.label : ""} {...handlers} />;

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
        <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-us27-line pb-1">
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
        {matching.length > 0 ? <ul className="divide-y divide-slate-200">{matching.map(row)}</ul> : (
          <p className="py-4 text-sm text-us27-muted">
            {visible.length ? "No papers match these filters. Try another year or paper." : "No papers are available to start."}
          </p>
        )}
      </section>

      {savedHidden.length > 0 && (
        <section aria-labelledby="pyq-saved-papers" className="border-t border-us27-line pt-4">
          <h2 id="pyq-saved-papers" className="text-lg font-semibold text-us27-brand">Saved work from unavailable papers</h2>
          <p className="mt-1 text-sm text-us27-muted">Resume an unfinished attempt or open a saved result.</p>
          <ul className="divide-y divide-slate-200">{savedHidden.map(row)}</ul>
        </section>
      )}
    </div>
  );
}

PaperBrowser.propTypes = { ...rowProps, papers: PropTypes.array.isRequired, pending: PropTypes.shape({ id: PropTypes.string.isRequired, label: PropTypes.string.isRequired }),
  filters: PropTypes.shape({ year: PropTypes.string.isRequired, paperType: PropTypes.string.isRequired }).isRequired,
  onFilter: PropTypes.func.isRequired,
};
