import Loading from "../Loading";
import { useId, useState } from "react";
import { Archive, BookOpen, CalendarClock, ChevronDown, ClipboardPenLine, FileText, Trophy } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton, HomeLink } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";
import { formatMockDateTime } from "../../util/mockSchedule";
import { getMockCycle } from "../../pages/mockTests/mockResultSummary";
import usePublishedMockTests from "../../pages/mockTests/usePublishedMockTests";
import QuizHistoryDisclosure from "./QuizHistoryDisclosure";

const action = "!gap-1.5 !px-2.5 !text-sm !no-underline";

function MockSessionCard({ tests, upcoming }) {
  if (!tests.length && !upcoming) return null;
  return (
    <section aria-label={tests.length ? "Live mocks" : "Upcoming mocks"} className="min-w-0 space-y-2">
      {tests.map(test => (
        <article key={test._id} aria-label="Open mock" className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border-l-4 border-emerald-500 bg-emerald-50 px-3.5 py-3 sm:px-4">
          <div className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">
            <p className="text-xs font-semibold text-emerald-900">Open now</p>
            <h2 className="font-semibold text-us27-brand">{test.title}</h2>
            <p className="text-sm text-us27-muted">Closes <time dateTime={test.endAt}>{formatMockDateTime(test.endAt)}</time></p>
          </div>
          <HomeLink to={"/mock-tests/" + test._id + "/start"} variant="primary" className={action}>
            <ClipboardPenLine size={16} aria-hidden="true" className="shrink-0" /> Start or resume official mock
          </HomeLink>
        </article>
      ))}
      {upcoming && <article className="flex min-w-0 flex-wrap items-center gap-3 rounded-lg border-l-4 border-us27-accent bg-us27-accent/20 px-3.5 py-3 sm:px-4">
        <CalendarClock size={19} aria-hidden="true" className="shrink-0 text-us27-brand" />
        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <p className="text-xs font-semibold text-amber-950">Next official mock</p>
          <h2 className="font-semibold text-us27-brand">{upcoming.title}</h2>
          <p className="text-sm text-us27-muted">Opens <time dateTime={upcoming.startAt}>{formatMockDateTime(upcoming.startAt)}</time></p>
        </div>
      </article>}
    </section>
  );
}

function PastMockGroup({ year, tests, defaultOpen, canReview }) {
  const panel = useId();
  const [open, setOpen] = useState(defaultOpen);
  const label = year ? "LDCE " + year : "Earlier mocks";

  return (
    <section aria-label={label} className="min-w-0 rounded-lg border border-us27-line bg-white">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(value => !value)}
          className={"flex min-h-12 w-full min-w-0 items-center gap-2.5 rounded-lg border-l-4 px-3 py-2 text-left text-us27-brand " +
            (open ? "rounded-b-none border-us27-accent bg-us27-accent/20 " : "border-transparent bg-slate-50 hover:bg-slate-100 ") + focus}>
          <Archive size={17} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 flex-1 font-semibold">{label}</span>
          <span className="text-xs text-us27-muted sm:text-sm">{tests.length} {tests.length === 1 ? "paper" : "papers"}</span>
          <ChevronDown size={16} aria-hidden="true" className={"shrink-0 motion-safe:transition-transform " + (open ? "rotate-180" : "")} />
        </button>
      </h3>
      <QuizHistoryDisclosure id={panel} open={open}>
        <ul className="divide-y divide-us27-line">
          {tests.map(test => (
            <li key={test._id} className="grid min-w-0 items-center gap-2.5 px-3.5 py-3 sm:px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <h4 className="min-w-0 font-semibold text-us27-brand [overflow-wrap:anywhere]">{test.title || "Mock test"}</h4>
              <p className="flex min-w-0 flex-wrap gap-x-2 gap-y-0.5 text-xs text-us27-muted sm:text-sm">
                {test.totalQuestions > 0 && <span>{test.totalQuestions} questions</span>}
                {test.durationMinutes > 0 && <span>{test.durationMinutes} min</span>}
              </p>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                {canReview && <HomeLink to={"/mock-tests/" + test._id + "/review?mode=practice"} variant="primary" className={action}>
                  <ClipboardPenLine size={16} aria-hidden="true" className="shrink-0" />
                  <span>Take as practice<span className="sr-only"> · {test.title}</span></span>
                </HomeLink>}
                {canReview && <HomeLink to={"/mock-tests/" + test._id + "/review"} className={action}>
                  <BookOpen size={16} aria-hidden="true" className="shrink-0" />
                  <span>Review paper<span className="sr-only"> · {test.title}</span></span>
                </HomeLink>}
                {test.showLeaderboardAfterEnd === true && <HomeLink to={"/mock-tests/" + test._id + "/leaderboard"} className={action}>
                  <Trophy size={16} aria-hidden="true" className="shrink-0" />
                  <span>Leaderboard<span className="sr-only"> · {test.title}</span></span>
                </HomeLink>}
              </div>
            </li>
          ))}
        </ul>
      </QuizHistoryDisclosure>
    </section>
  );
}

export default function DashboardMocks({ canReview }) {
  const { tests, response, error, refreshing, loadTests } = usePublishedMockTests();
  const active = tests.filter(test => test.computedStatus === "active").sort((a, b) => Date.parse(a.endAt) - Date.parse(b.endAt));
  const upcoming = tests.filter(test => test.computedStatus === "upcoming").sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt))[0];
  const groups = new Map();
  const closed = tests.filter(test => test.computedStatus === "closed").sort((a, b) => Date.parse(b.endAt) - Date.parse(a.endAt));
  for (const test of closed) {
    const year = getMockCycle(test);
    const papers = groups.get(year) ?? [];
    papers.push(test);
    groups.set(year, papers);
  }
  const years = [...groups.keys()].sort((a, b) => (b ?? 0) - (a ?? 0));

  return (
    <div className="min-w-0 space-y-4 text-sm sm:space-y-5 sm:text-base">
      <MockSessionCard tests={active} upcoming={upcoming} />
      <section aria-labelledby="dashboard-mock-library" className="min-w-0 space-y-3">
        <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="min-w-0 flex-1 basis-40">
            <h2 id="dashboard-mock-library" className="text-base font-semibold text-us27-brand sm:text-lg">Past mock papers</h2>
            {!!years.length && canReview && <p className="text-xs text-us27-muted sm:text-sm">Practise privately. Official scores and rankings stay with the live attempt.</p>}
          </div>
          <HomeLink to="/mock-tests/results" className={action}><FileText size={16} aria-hidden="true" className="shrink-0" /> My official results</HomeLink>
        </header>
        {!response && !error && <Loading label="Loading mock papers…" variant="inline" />}
        {error && <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-rose-800">Couldn’t load the published mock list.</p>
          <HomeButton onClick={loadTests} disabled={refreshing}>Retry</HomeButton>
        </div>}
        {response && !years.length && <p className="text-sm text-us27-muted">Closed, published mocks will appear here.</p>}
        {!!years.length && !canReview && <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
          <p className="text-sm text-us27-muted">Past-paper practice and question review are included with paid mock access.</p>
          <HomeLink to="/subscribe" className={action}>View subscription</HomeLink>
        </div>}
        {years.map((year, index) => <PastMockGroup key={year ?? "earlier"} year={year} tests={groups.get(year)}
          defaultOpen={index === 0} canReview={canReview} />)}
      </section>
    </div>
  );
}

MockSessionCard.propTypes = { tests: PropTypes.array.isRequired, upcoming: PropTypes.object };
PastMockGroup.propTypes = { year: PropTypes.number, tests: PropTypes.array.isRequired, defaultOpen: PropTypes.bool.isRequired, canReview: PropTypes.bool.isRequired };
DashboardMocks.propTypes = { canReview: PropTypes.bool.isRequired };
