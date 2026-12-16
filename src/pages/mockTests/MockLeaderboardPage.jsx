import { pageFrame } from "../../components/layout/pageFrame";
import { useRef } from "react";
import PropTypes from "prop-types";
import { useParams } from "react-router-dom";
import { FiArrowLeft, FiChevronDown, FiChevronLeft, FiChevronRight, FiFileText, FiRefreshCw, FiSearch, FiX } from "react-icons/fi";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import { focus } from "../../components/navigation/ui";
import { formatMockDateTime } from "../../util/mockSchedule";
import { formatScore } from "../Admin/mocks/mockFormatters";
import MockLeaderboardEntries from "./MockLeaderboardEntries";
import useMockLeaderboard, { MOCK_LEADERBOARD_SEARCH_LIMIT } from "./useMockLeaderboard";

const icon = "h-4 w-4 shrink-0";
const notice = "rounded-lg bg-slate-50 p-3 text-us27-muted [overflow-wrap:anywhere]";

function RankingSummary({ summary }) {
  const metrics = [
    ["Ranked attempts", summary.totalRanked],
    ["Highest score", summary.totalRanked ? formatScore(summary.highestScore) : "—"],
    ["Average score", summary.totalRanked ? formatScore(summary.averageScore) : "—"],
  ];

  return (
    <dl className="grid min-w-0 grid-cols-3 divide-x divide-us27-line rounded-lg bg-slate-50 py-2.5 [overflow-wrap:anywhere] sm:py-3">
      {metrics.map(([label, value]) => (
        <div key={label} className="min-w-0 px-2.5 sm:px-4">
          <dt className="text-xs text-us27-muted sm:text-sm">{label}</dt>
          <dd className="mt-0.5 text-base font-semibold tabular-nums text-us27-brand sm:text-lg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

RankingSummary.propTypes = {
  summary: PropTypes.shape({
    totalRanked: PropTypes.number.isRequired,
    highestScore: PropTypes.number,
    averageScore: PropTypes.number,
  }).isRequired,
};

function RankingPagination({ page, pages, onChange }) {
  return (
    <nav aria-label="Leaderboard pages" className="flex min-w-0 flex-wrap items-center justify-between gap-2">
      <HomeButton onClick={() => onChange(page - 1)} disabled={page <= 1}>
        <FiChevronLeft aria-hidden="true" className={icon} /> Previous
      </HomeButton>
      <span className="min-w-0 text-sm tabular-nums text-us27-muted">Page {page} of {pages}</span>
      <HomeButton onClick={() => onChange(page + 1)} disabled={page >= pages}>
        Next <FiChevronRight aria-hidden="true" className={icon} />
      </HomeButton>
    </nav>
  );
}

RankingPagination.propTypes = {
  page: PropTypes.number.isRequired,
  pages: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

function rankingsStatus(pagination, search) {
  const { total, page, limit, pages } = pagination;
  if (!total) return search ? "No participants match your search." : "No ranked attempts yet.";
  if (search) return `${total} ${total === 1 ? "match" : "matches"}`;
  if (pages > 1) {
    const first = (page - 1) * limit + 1;
    const last = Math.min(page * limit, total);
    return `Showing ${first}–${last} of ${total}`;
  }
  return `${total} ${total === 1 ? "ranked attempt" : "ranked attempts"}`;
}

function MockLeaderboard({ mockTestId }) {
  const board = useMockLeaderboard(mockTestId);
  const searchInput = useRef(null);
  const rankingsHeading = useRef(null);
  const unavailable = board.error?.code === "LEADERBOARD_UNAVAILABLE";
  const missingTest = board.error?.status === 404;
  const blocked = unavailable || missingTest;
  const test = blocked ? null : board.lastResponse?.mockTest;
  const summary = blocked ? null : board.lastResponse?.summary;
  const results = board.response;
  const filtering = Boolean(board.searchTerm.trim());
  const singleUnfilteredPage = !board.search && results?.pagination.total > 0 && results.pagination.pages === 1;

  function clearSearch() {
    board.clearSearch();
    searchInput.current?.focus();
  }

  function changePage(page) {
    board.changePage(page);
    rankingsHeading.current?.focus();
  }

  return (
    <main className={pageFrame + " space-y-4 py-5 text-sm text-us27-ink sm:space-y-5 sm:py-8 sm:text-base"}>
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-x-5 gap-y-3">
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">Mock leaderboard</h1>
          {test?.title && <p className="mt-1 font-medium">{test.title}</p>}
          {test?.endAt && (
            <p className="mt-0.5 text-xs text-us27-muted sm:text-sm">
              Closed <time dateTime={test.endAt}>{formatMockDateTime(test.endAt)}</time>
            </p>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap gap-2">
          <HomeLink to="/mock-tests/results" variant="primary" className="no-underline">
            <FiFileText aria-hidden="true" className={icon} /> My mock results
          </HomeLink>
          <HomeLink to="/mock-tests" className="no-underline">
            <FiArrowLeft aria-hidden="true" className={icon} /> Back to mocks
          </HomeLink>
        </div>
      </header>

      {summary && <RankingSummary summary={summary} />}

      <section aria-labelledby="mock-rankings-heading" className="min-w-0 space-y-3">
        <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-5 gap-y-2">
          <h2 id="mock-rankings-heading" tabIndex={-1} ref={rankingsHeading} className={"scroll-mt-24 rounded-sm text-lg font-semibold text-us27-brand sm:text-xl " + focus}>
            Rankings
          </h2>
          {!blocked && (
            <div className="flex w-full min-w-0 items-end gap-2 sm:w-auto sm:flex-1 sm:justify-end">
              <div role="search" aria-label="Leaderboard" className="min-w-0 flex-1 sm:max-w-xs">
                <label htmlFor="mock-leaderboard-search" className="mb-1 block text-xs font-medium text-us27-muted sm:text-sm">
                  Search participant name
                </label>
                <div className="flex min-w-0 items-center rounded-md border border-us27-line bg-white focus-within:border-us27-brand focus-within:ring-2 focus-within:ring-us27-brand focus-within:ring-offset-2">
                  <FiSearch aria-hidden="true" className={icon + " ml-2.5 text-us27-muted"} />
                  <input
                    id="mock-leaderboard-search"
                    ref={searchInput}
                    type="search"
                    value={board.searchTerm}
                    maxLength={MOCK_LEADERBOARD_SEARCH_LIMIT}
                    onChange={event => board.setSearchTerm(event.target.value)}
                    className="min-h-11 min-w-0 flex-1 rounded-md bg-transparent px-2 text-base focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  />
                  {board.searchTerm && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      title="Clear search"
                      onClick={clearSearch}
                      className={"inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-us27-muted hover:bg-slate-100 " + focus}
                    >
                      <FiX aria-hidden="true" className={icon} />
                    </button>
                  )}
                </div>
              </div>
              {!board.error && (
                <HomeButton variant="text" aria-label="Refresh rankings" title="Refresh rankings" onClick={board.refresh} disabled={board.loading}>
                  <FiRefreshCw aria-hidden="true" className={icon} />
                  <span className="hidden md:inline">Refresh</span>
                </HomeButton>
              )}
            </div>
          )}
        </div>

        {board.error ? (
          <div className={notice + " flex flex-wrap items-center justify-between gap-2"}>
            <p role={blocked ? "status" : "alert"} className="min-w-0">
              {blocked ? board.error.message : "Rankings could not be loaded. Please try again."}
            </p>
            {!missingTest && <HomeButton onClick={board.refresh}>{unavailable ? "Refresh status" : "Retry rankings"}</HomeButton>}
          </div>
        ) : (
          <p role="status" className={singleUnfilteredPage && !board.loading ? "sr-only" : "text-xs text-us27-muted sm:text-sm"}>
            {board.loading && (results ? "Refreshing rankings…" : filtering ? "Searching participants…" : "Loading rankings…")}
            {!board.loading && results && rankingsStatus(results.pagination, board.search)}
          </p>
        )}

        {results?.finalizing && (
          <p className={notice}>Some attempts are still being finalized. Rankings refresh automatically.</p>
        )}

        {results?.data.length > 0 && (
          <>
            <MockLeaderboardEntries key={board.search + ":" + board.page} entries={results.data} />
            {results.pagination.pages > 1 && (
              <RankingPagination page={results.pagination.page} pages={results.pagination.pages} onChange={changePage} />
            )}
          </>
        )}

        {summary?.totalRanked > 0 && (
          <details className="group border-t border-us27-line pt-1 text-sm">
            <summary className={"flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-md px-2 font-medium text-us27-muted hover:bg-slate-50 [&::-webkit-details-marker]:hidden " + focus}>
              How rankings are calculated
              <FiChevronDown aria-hidden="true" className={icon + " group-open:rotate-180"} />
            </summary>
            <p className="max-w-prose px-2 pb-2 text-us27-muted">
              Higher scores rank first. Ties use more correct answers, fewer incorrect answers, shorter time used and earlier submission.
            </p>
          </details>
        )}
      </section>
    </main>
  );
}

MockLeaderboard.propTypes = { mockTestId: PropTypes.string.isRequired };

export default function MockLeaderboardPage() {
  const { mockTestId } = useParams();
  return <MockLeaderboard key={mockTestId} mockTestId={mockTestId} />;
}
