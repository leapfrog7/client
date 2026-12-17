import Loading from "../../components/Loading";
import { pageFrame } from "../../components/layout/pageFrame";
import PropTypes from "prop-types";
import { FiClipboard, FiFileText, FiRefreshCw } from "react-icons/fi";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import MockTestSchedule from "../../components/mocks/MockTestSchedule";
import Seo from "../../components/Seo";
import PublishedMockList from "./PublishedMockList";
import usePublishedMockTests from "./usePublishedMockTests";

export default function MockTestsPage({ canReview }) {
  const { tests, response, refreshing, error, loadTests } = usePublishedMockTests();

  return (
    <main className={pageFrame + " space-y-4 py-5 text-sm text-us27-ink sm:space-y-5 sm:py-8 sm:text-base"}>
      <Seo title="LDCE Mock Tests" description="Find published LDCE mock tests, their open windows and your saved results." path="/mock-tests" />
      <header className="flex min-w-0 flex-wrap items-end justify-between gap-x-5 gap-y-3 border-b border-us27-line pb-4">
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-us27-accent text-us27-brand sm:row-span-2 sm:h-12 sm:w-12">
            <FiClipboard aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">Mock tests</h1>
          <p className="col-span-2 max-w-2xl text-us27-muted sm:col-span-1">The standard LDCE mock has 40 questions in 30 minutes. Take one free attempt per live mock and compare your score on the leaderboard after it closes.</p>
        </div>
        <div className="flex min-w-0 flex-wrap gap-2">
          <HomeLink to="/mock-tests/results" variant="secondary" className="no-underline">
            <FiFileText aria-hidden="true" className="h-4 w-4 shrink-0" /> View my results
          </HomeLink>
          <HomeButton variant="text" disabled={refreshing} onClick={loadTests}>
            <FiRefreshCw aria-hidden="true" className="h-4 w-4 shrink-0" />
            {refreshing ? "Refreshing…" : error ? "Retry status" : "Refresh status"}
          </HomeButton>
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-800 [overflow-wrap:anywhere]">
          {response ? "Could not refresh the test list. " : ""}{error}
        </p>
      )}
      {!response && !error && <Loading label="Loading mock tests…" />}
      {response && <PublishedMockList tests={tests} canReview={canReview} />}
      {response && !canReview && tests.some(test => test.computedStatus === "closed") && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-3">
          <p className="text-us27-muted">Paid members can practise past mocks and review the questions.</p>
          <HomeLink to="/subscribe" className="no-underline">View subscription</HomeLink>
        </div>
      )}
      <MockTestSchedule />
    </main>
  );
}

MockTestsPage.propTypes = { canReview: PropTypes.bool.isRequired };
