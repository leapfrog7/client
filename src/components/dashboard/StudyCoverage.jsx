import { BookOpen, Layers, ListChecks } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../homepage/HomeControls";
import { coveragePercent, formatPercent, studyPapers } from "./dashboardModel";

const integer = new Intl.NumberFormat("en-IN");
const paperIcons = { paperI: BookOpen, paperII: Layers };
const entrance = "motion-safe:animate-fade-in motion-safe:[animation-duration:280ms] motion-safe:[animation-fill-mode:backwards]";

export default function StudyCoverage({ summaries, status, onRetry, countsOnly = false }) {
  const overall = studyPapers.reduce(({ attempted, total }, { id }) => ({
    attempted: attempted + summaries[id].attempted,
    total: total + summaries[id].total,
  }), { attempted: 0, total: 0 });
  const percent = countsOnly ? null : coveragePercent(overall);
  const ready = status === "ready" && (countsOnly || percent !== null);
  const title = countsOnly ? "Questions attempted" : "Question-bank coverage";

  return (
    <section aria-labelledby="dashboard-coverage" className="min-w-0 rounded-xl bg-white p-2.5 ring-1 ring-inset ring-us27-line sm:p-3.5">
      {ready ? (
        <div className="grid min-w-0 gap-2.5 sm:gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <div className={"flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-us27-accent/20 px-3 py-3 sm:gap-x-4 sm:px-4 " + entrance}>
            {countsOnly ? (
              <span aria-hidden="true" className="grid size-[44px] shrink-0 place-items-center rounded-lg bg-white/70 text-us27-brand">
                <ListChecks size={23} />
              </span>
            ) : (
              <svg viewBox="0 0 40 40" aria-hidden="true" className="size-[46px] shrink-0 text-us27-brand sm:size-[56px]">
                <circle cx="20" cy="20" r="16" fill="none" strokeWidth="3.5" className="stroke-slate-300" />
                {percent > 0 && (
                  <circle cx="20" cy="20" r="16" fill="none" strokeWidth="3.5" pathLength="100"
                    strokeDasharray={percent + " 100"} transform="rotate(-90 20 20)" className="stroke-current" />
                )}
              </svg>
            )}
            <div className="min-w-0 flex-1 basis-32">
              <h2 id="dashboard-coverage" className="text-sm font-semibold text-us27-brand [overflow-wrap:anywhere] sm:text-base">{title}</h2>
              <p className="mt-0.5 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
                <span className="text-[1.375rem] font-bold leading-tight text-us27-brand [overflow-wrap:anywhere] sm:text-[1.75rem]">
                  {countsOnly ? integer.format(overall.attempted) : formatPercent(percent)}
                </span>
                <span className="text-xs text-us27-muted sm:text-sm">
                  {countsOnly ? "across both papers" : integer.format(overall.attempted) + " of " + integer.format(overall.total) + " attempted"}
                </span>
              </p>
            </div>
          </div>

          <ul className={"grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2.5 sm:gap-3.5 " +
            entrance + " motion-safe:[animation-delay:65ms]"}>
            {studyPapers.map(({ id, label }) => {
              const summary = summaries[id];
              const paperPercent = countsOnly ? null : coveragePercent(summary);
              const PaperIcon = paperIcons[id];
              return (
                <li key={id} className="flex min-w-0 flex-col justify-center rounded-lg bg-slate-50 px-2.5 py-2 sm:px-4 sm:py-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-us27-brand sm:text-sm">
                    <PaperIcon className="size-4 shrink-0 text-us27-muted" aria-hidden="true" /> {label}
                  </p>
                  <p className="mt-1 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
                    <span className="text-base font-bold leading-tight text-us27-brand [overflow-wrap:anywhere] sm:text-lg">
                      {countsOnly ? integer.format(summary.attempted) : paperPercent === null ? "—" : formatPercent(paperPercent)}
                    </span>
                    <span className="text-xs text-us27-muted [overflow-wrap:anywhere] sm:text-sm">
                      {countsOnly ? "attempted" : paperPercent === null ? "No questions" :
                        integer.format(summary.attempted) + " of " + integer.format(summary.total)}
                    </span>
                  </p>
                  {paperPercent !== null && (
                    <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="block h-full w-full">
                        <rect width={paperPercent} height="6" className="fill-us27-brand motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out" />
                      </svg>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="rounded-lg bg-us27-accent/20 px-3 py-3 sm:px-4">
          <h2 id="dashboard-coverage" className="text-sm font-semibold text-us27-brand sm:text-base">{title}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-us27-muted">
            <p role="status">{status === "error" ? "Couldn’t load coverage." :
              status === "ready" ? "There are no questions in the bank yet." : "Loading coverage…"}</p>
            {status === "error" && <HomeButton onClick={onRetry}>Retry progress</HomeButton>}
          </div>
        </div>
      )}
    </section>
  );
}

StudyCoverage.propTypes = {
  summaries: PropTypes.object.isRequired,
  status: PropTypes.string.isRequired,
  onRetry: PropTypes.func.isRequired,
  countsOnly: PropTypes.bool,
};
