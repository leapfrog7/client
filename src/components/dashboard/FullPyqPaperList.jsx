import { useId, useRef, useState } from "react";
import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing, ChevronDown, ClipboardPenLine, FileText, RotateCcw } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton, HomeLink } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";
import { studyLinks } from "../homepage/homeLinks";
import { formatResultDate } from "../../pages/quiz/previousYear/utils/resultReview";
import QuizHistoryDisclosure from "./QuizHistoryDisclosure";
import useRetainedHistory from "./useRetainedHistory";
import PaperPerformanceDialog from "./PaperPerformanceDialog";

const fullPapersPath = studyLinks[0].path;
const yearsOrder = new Intl.Collator("en-IN", { numeric: true });
const scoreFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const statuses = {
  active: { label: "In progress", className: "bg-amber-50 text-amber-900" },
  submitted: { label: "Completed", className: "bg-emerald-50 text-emerald-900" },
  untouched: { label: "Not started", className: "bg-slate-100 text-us27-muted" },
};

const actionClass = "!gap-1.5 !px-2.5 !text-sm !no-underline";
const isActive = paper => paper.sessionStatus === "in_progress";
const isComplete = paper => paper.hasLatestResult;

export function FullPyqProgress({ papers }) {
  const completed = papers.filter(isComplete).length;
  const active = papers.filter(isActive).length;
  return (
    <section aria-label="Full-paper progress" className="min-w-0 flex-1 basis-48">
      <h2 className="text-base font-semibold text-us27-brand sm:text-lg">Full papers</h2>
      {papers.length > 0 && (
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-us27-muted sm:text-sm">
          <span>{completed} of {papers.length} {papers.length === 1 ? "paper" : "papers"} completed</span>
          {active > 0 && <span className="inline-flex items-center gap-1.5 font-medium text-amber-900">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-500" /> {active} in progress
          </span>}
        </p>
      )}
    </section>
  );
}

function PaperRow({ paper, year, openingId, onOpen, onPerformance }) {
  const active = isActive(paper);
  const completed = isComplete(paper);
  const { label, className } = statuses[active ? "active" : completed ? "submitted" : "untouched"];
  const score = paper.latestResultSummary?.score;
  const date = formatResultDate(paper.latestResultSummary?.submittedAt);
  const suffix = " · " + paper.paperType + ", " + year;
  const paperAction = active ? "Resume paper" : completed ? "Retake paper" : "Start paper";
  const resultPath = paper.latestAttemptId
    ? fullPapersPath + "?attempt=" + paper.latestAttemptId
    : fullPapersPath + "?savedResult=" + paper._id;

  return (
    <li className="grid min-w-0 items-center gap-2.5 bg-white px-3 py-3.5 sm:gap-x-4 sm:px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_min(54%,30rem)]">
      <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
          <h4 className="flex min-w-0 items-start gap-2 text-sm font-semibold text-us27-brand sm:text-base">
            <FileText size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-us27-muted" /> {paper.paperType}
          </h4>
          <span className={"rounded px-1.5 py-0.5 text-xs font-medium " + className}>{label}</span>
        </div>
      </div>
      <div className={!completed ? "hidden lg:block" : "min-w-0 [overflow-wrap:anywhere]"}>
        {completed && (Number.isFinite(score) || date) && (
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs tabular-nums text-us27-muted sm:text-sm">
            {Number.isFinite(score) && <p>Last submitted score <strong className="font-semibold text-us27-ink">{scoreFormat.format(score)} marks</strong></p>}
            {date && <p>{date}</p>}
          </div>
        )}
      </div>
      <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 lg:grid lg:grid-cols-3">
        {completed && !active && (
          <HomeLink to={resultPath} variant="primary" className={actionClass}>
            <FileText size={16} aria-hidden="true" className="shrink-0" />
            <span>Review result<span className="sr-only">{suffix}</span></span>
          </HomeLink>
        )}
        <HomeButton variant={active || !completed ? "primary" : "secondary"} className={actionClass}
          disabled={!!openingId} onClick={() => onOpen(paper, active)}>
          {completed && !active ? <RotateCcw size={16} aria-hidden="true" className="shrink-0" /> :
            <ClipboardPenLine size={16} aria-hidden="true" className="shrink-0" />}
          <span>{openingId === paper._id ? "Opening…" : paperAction}<span className="sr-only">{suffix}</span></span>
        </HomeButton>
        {completed && active && (
          <HomeLink to={resultPath} variant="secondary" className={actionClass}>
            <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
            <span>Review result<span className="sr-only">{suffix}</span></span>
          </HomeLink>
        )}
        {completed && (
          <HomeButton variant="text" aria-haspopup="dialog" className={actionClass + " lg:col-start-3"}
            onClick={event => { event.currentTarget.focus({ preventScroll: true }); onPerformance(paper); }}>
            <ChartNoAxesColumnIncreasing size={16} aria-hidden="true" className="shrink-0" />
            <span>Performance<span className="sr-only">{suffix}</span></span>
          </HomeButton>
        )}
      </div>
    </li>
  );
}

function YearGroup({ year, papers, open, onToggle, openingId, onOpen, onPerformance }) {
  const panelId = useId();
  const retain = useRetainedHistory(open);
  const complete = papers.filter(isComplete).length;
  const active = papers.filter(isActive).length;

  return (
    <section aria-label={year + " full papers"} className="min-w-0 rounded-lg border border-us27-line bg-white">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}
          className={"flex min-h-12 w-full min-w-0 items-center gap-x-2.5 rounded-lg border-l-4 px-2.5 py-2 text-left text-us27-brand sm:gap-x-3 sm:px-3 " +
            (open ? "rounded-b-none border-us27-accent bg-us27-accent/20 " : "border-transparent bg-slate-50 hover:bg-slate-100 ") + focus}>
          <CalendarDays size={16} aria-hidden="true" className="shrink-0" />
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <strong className="text-base tabular-nums [overflow-wrap:anywhere] sm:text-lg">{year}</strong>
            <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums text-us27-muted sm:text-sm">
              <span>{complete} of {papers.length} completed</span>
              {active > 0 && <span className="inline-flex items-center gap-1.5 font-medium text-amber-900">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-500" /> {active} in progress
              </span>}
            </span>
          </span>
          <ChevronDown size={16} aria-hidden="true" className={"shrink-0 motion-safe:transition-transform " + (open ? "rotate-180" : "")} />
        </button>
      </h3>
      <QuizHistoryDisclosure id={panelId} open={open}>
        {retain && <ul className="min-w-0 divide-y divide-us27-line">
          {papers.map(paper => <PaperRow key={paper._id} paper={paper} year={year} openingId={openingId} onOpen={onOpen} onPerformance={onPerformance} />)}
        </ul>}
      </QuizHistoryDisclosure>
    </section>
  );
}

export default function FullPyqPaperList({ papers, recentAttemptId, openingId, onOpen }) {
  const [expandedYears, setExpandedYears] = useState(null);
  const [performancePaper, setPerformancePaper] = useState(null);
  const performanceCache = useRef(new Map());
  const grouped = new Map();
  for (const paper of papers) {
    const year = String(paper.year);
    const items = grouped.get(year) || [];
    items.push(paper);
    grouped.set(year, items);
  }
  const years = [...grouped.keys()].sort((a, b) => yearsOrder.compare(b, a));
  const recentPaper = recentAttemptId && papers.find(paper => isActive(paper) && paper.activeAttemptId === recentAttemptId);
  const defaultYear = recentPaper ? String(recentPaper.year) : years.find(year => grouped.get(year).some(isActive)) ?? years[0];
  const isOpen = year => expandedYears ? expandedYears.has(year) : year === defaultYear;

  function toggle(year) {
    setExpandedYears(current => {
      const next = new Set(current ?? [defaultYear]);
      if (next.has(year)) next.delete(year);
      else next.add(year);
      return next;
    });
  }

  return (
    <div className="min-w-0 space-y-2.5 sm:space-y-3">
      {years.map(year => (
        <YearGroup key={year} year={year}
          papers={grouped.get(year).sort((a, b) => a.paperType.localeCompare(b.paperType))}
          open={isOpen(year)} onToggle={() => toggle(year)} openingId={openingId} onOpen={onOpen} onPerformance={setPerformancePaper} />
      ))}
      {performancePaper && <PaperPerformanceDialog key={performancePaper._id} paper={performancePaper}
        cache={performanceCache.current} onClose={() => setPerformancePaper(null)} />}
    </div>
  );
}

const paperActions = { openingId: PropTypes.string, onOpen: PropTypes.func.isRequired };
FullPyqProgress.propTypes = { papers: PropTypes.array.isRequired };
PaperRow.propTypes = { ...paperActions, paper: PropTypes.object.isRequired, year: PropTypes.string.isRequired, onPerformance: PropTypes.func.isRequired };
YearGroup.propTypes = {
  ...paperActions, papers: PropTypes.array.isRequired, year: PropTypes.string.isRequired,
  open: PropTypes.bool.isRequired, onToggle: PropTypes.func.isRequired, onPerformance: PropTypes.func.isRequired,
};
FullPyqPaperList.propTypes = {
  ...paperActions, papers: PropTypes.array.isRequired, recentAttemptId: PropTypes.string,
};
