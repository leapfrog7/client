import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Search } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton } from "../homepage/HomeControls";
import { focus } from "../homepage/ui";
import useQuizHistoryPage, { quizHistoryPath } from "../quiz/useQuizHistoryPage";
import { calendarQuizRange } from "../quiz/quizAnalyticsRanges";
import { HistoryPagination, HistoryStatus } from "./QuizHistoryControls";
import QuizHistoryTimeline from "./QuizHistoryTimeline";
import TopicQuizReview from "./TopicQuizReview";
import QuizHistoryDisclosure from "./QuizHistoryDisclosure";
import useRetainedHistory from "./useRetainedHistory";
import { DESKTOP_NAV_QUERY } from "../navigation/navigationModel";

const isDesktop = () => window.matchMedia(DESKTOP_NAV_QUERY).matches;
function subscribeToDesktop(listener) {
  const media = window.matchMedia(DESKTOP_NAV_QUERY);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

function historyReturnTarget(trigger, heading) {
  if (!trigger?.isConnected) return heading;
  const monthToggle = trigger.closest("[data-history-month]")?.querySelector("[data-history-month-toggle]");
  return monthToggle?.getAttribute("aria-expanded") === "false" ? monthToggle : trigger;
}

export default function TopicQuizHistory({ topicId, userId, firstPage, filter, onClearFilter, headingAs: Heading = "h4" }) {
  const searchId = useId();
  const reviewId = useId();
  const historyHeading = useRef(null);
  const reviewHeading = useRef(null);
  const searchTrigger = useRef(null);
  const searchInput = useRef(null);
  const returnPosition = useRef(null);
  const restoreFocus = useRef(false);
  const focusNewPage = useRef(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState("");
  const [selection, setSelection] = useState(() => filter?.attemptId ? { id: filter.attemptId, viewKey: "0/" } : null);
  const [view, setView] = useState({ query: "", index: 0, cursors: [""] });
  const [questionPage, setQuestionPage] = useState(null);
  const wide = useSyncExternalStore(subscribeToDesktop, isDesktop);
  const keepSearch = useRetainedHistory(searchOpen);
  const retainedReview = useRetainedHistory(wide ? null : selection);
  const viewKey = view.index + "/" + view.query;

  const params = new URLSearchParams();
  if (filter?.recent) params.set("recent", String(filter.recent));
  if (filter?.from) {
    params.set("from", filter.from);
    params.set("until", filter.until);
  }
  if (view.query) params.set("q", view.query);
  if (view.cursors[view.index]) params.set("before", view.cursors[view.index]);
  const path = quizHistoryPath(topicId);
  const showFirstPage = !!firstPage && !view.query && view.index === 0;
  const requestedPage = useQuizHistoryPage(showFirstPage ? null : path + "?" + params, { userId, topicId });
  const { data, loading, error, retry } = showFirstPage ? firstPage : requestedPage;
  const latestId = data?.items[0]?._id;
  const explicitId = selection?.viewKey === viewKey ? selection.id : null;
  const openId = explicitId || (wide ? latestId : null);
  const mobileReviewId = !wide && retainedReview?.viewKey === viewKey ? retainedReview.id : null;
  const displayedId = wide ? openId : mobileReviewId;
  const attempt = displayedId ? data?.items.find(item => item._id === displayedId) ??
    (filter?.attempt?._id === displayedId ? filter.attempt : null) : null;
  const page = questionPage?.attemptId === displayedId && questionPage?.viewKey === viewKey ? questionPage.page : 1;
  const questionsParams = new URLSearchParams({ page: String(page) });
  if (view.query) questionsParams.set("q", view.query);
  const reviewRequest = useQuizHistoryPage(displayedId ? path + "/" + displayedId + "?" + questionsParams : null);

  useLayoutEffect(() => {
    if (selection) {
      const focusReview = () => {
        reviewHeading.current?.focus({ preventScroll: true });
        reviewHeading.current?.closest("section")?.scrollIntoView({ block: "nearest", behavior: "instant" });
      };
      focusReview();
      if (document.activeElement !== reviewHeading.current) {
        const frame = window.requestAnimationFrame(focusReview);
        return () => window.cancelAnimationFrame(frame);
      }
    } else if (restoreFocus.current) {
      const position = returnPosition.current;
      const target = historyReturnTarget(position?.trigger, historyHeading.current);
      target?.focus({ preventScroll: true });
      if (mobileReviewId) return;
      restoreFocus.current = false;
      returnPosition.current = null;
      if (position) window.scrollTo({ top: position.y, behavior: "instant" });
      target?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [selection, mobileReviewId, wide]);

  useLayoutEffect(() => {
    if (!searchOpen) return;
    const focusInput = () => searchInput.current?.focus({ preventScroll: true });
    focusInput();
    if (document.activeElement !== searchInput.current) {
      const frame = window.requestAnimationFrame(focusInput);
      return () => window.cancelAnimationFrame(frame);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (loading || !focusNewPage.current) return;
    focusNewPage.current = false;
    historyHeading.current?.focus({ preventScroll: true });
    historyHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [loading, view.index]);

  function closeReview() {
    if (wide) {
      const target = historyReturnTarget(returnPosition.current?.trigger, historyHeading.current);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest", behavior: "instant" });
      return;
    }
    restoreFocus.current = true;
    setSelection(null);
  }

  function openReview(id, trigger) {
    if (!wide && id === explicitId) {
      closeReview();
      return;
    }
    returnPosition.current = { trigger, y: window.scrollY };
    setSelection({ id, viewKey });
  }

  function applySearch(value) {
    const query = value.trim();
    if (query.length === 1) {
      setInputError("Enter at least two characters to search.");
      return;
    }
    setInputError("");
    setSelection(null);
    if (query !== view.query || view.index) setView({ query, index: 0, cursors: [""] });
  }

  function clearSearch() {
    setInput("");
    applySearch("");
    (searchOpen ? searchInput.current : searchTrigger.current)?.focus({ preventScroll: true });
  }

  function changePage(direction) {
    if (loading || (direction > 0 ? !data?.next : view.index === 0)) return;
    focusNewPage.current = true;
    setSelection(null);
    setView(previous => ({
      ...previous,
      index: previous.index + direction,
      cursors: direction > 0 ? [...previous.cursors.slice(0, previous.index + 1), data.next] : previous.cursors,
    }));
  }

  const review = displayedId ? (
    <TopicQuizReview key={displayedId} id={reviewId} headingRef={reviewHeading} headingAs={Heading}
      attempt={attempt} request={reviewRequest} page={page} query={view.query} onClose={closeReview}
      onPageChange={direction => setQuestionPage({ attemptId: displayedId, viewKey, page: page + direction })} />
  ) : null;

  return (
    <section aria-label="Topic quiz history" className="mx-auto mb-2 w-full min-w-0 max-w-6xl text-sm lg:rounded-xl lg:bg-slate-50 lg:p-5">
      {!wide && (
        <QuizHistoryDisclosure open={!!openId}>
          {review && <div className="pb-3">{review}</div>}
        </QuizHistoryDisclosure>
      )}
      <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-6">
        <div className="min-w-0 space-y-3.5 rounded-xl bg-slate-50 p-2.5 sm:p-4 lg:bg-transparent lg:p-0">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <div className="min-w-0">
              <Heading ref={historyHeading} tabIndex={-1}
                className={"scroll-mt-3 rounded-sm text-base font-semibold text-us27-brand sm:text-lg " + focus}>
                Quiz history
              </Heading>
              <p className="mt-0.5 text-xs text-us27-muted">All times in IST</p>
            </div>
            <HomeButton ref={searchTrigger} variant="text" aria-expanded={searchOpen} aria-controls={searchId}
              onClick={() => setSearchOpen(open => !open)} className="!px-2.5 !text-sm">
              <Search aria-hidden="true" className="size-4 shrink-0" /> {searchOpen ? "Hide search" : "Find a question"}
            </HomeButton>
          </div>

          {filter && (
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <p className="min-w-0 font-medium text-us27-muted [overflow-wrap:anywhere]">
                {filter.label}{filter.from ? " · " + calendarQuizRange(filter) + " IST" : ""}
              </p>
              <HomeButton variant="text" className="!text-sm" onClick={onClearFilter}>Show all quizzes</HomeButton>
            </div>
          )}

          <QuizHistoryDisclosure id={searchId} open={searchOpen}>
            {keepSearch && (
              <form className="space-y-2 rounded-lg border border-us27-line bg-white p-3" role="search" aria-label="Find a question in quiz history"
                onSubmit={event => { event.preventDefault(); applySearch(input); }}>
                <label htmlFor={searchId + "-input"} className="block font-semibold text-us27-brand">Search question text</label>
                <p id={searchId + "-hint"} className="text-xs leading-snug text-us27-muted">
                  Enter words from a question in your submitted quizzes for this topic.
                </p>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <input ref={searchInput} id={searchId + "-input"} type="search" aria-invalid={!!inputError}
                    aria-describedby={searchId + "-hint" + (inputError ? " " + searchId + "-error" : "")}
                    className={"min-h-11 min-w-0 flex-1 basis-36 rounded-md border border-us27-line px-2.5 text-sm text-us27-ink " + focus}
                    value={input} placeholder="e.g. Fundamental Rights" maxLength={100} onChange={event => { setInput(event.target.value); setInputError(""); }} />
                  <HomeButton type="submit" className="!px-3 !text-sm">Search</HomeButton>
                </div>
                {inputError && <p id={searchId + "-error"} role="status" className="text-sm text-red-800">{inputError}</p>}
              </form>
            )}
          </QuizHistoryDisclosure>

          {view.query && (
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <p className="min-w-0 text-us27-muted [overflow-wrap:anywhere]">Quizzes containing “{view.query}”</p>
              <HomeButton variant="text" className="!px-2.5 !text-sm" onClick={clearSearch}>Clear search</HomeButton>
            </div>
          )}

          <HistoryStatus loading={loading} error={error} retry={retry} label="quiz history" />
          {data?.items.length === 0 && (
            <p role="status" className="rounded-lg bg-white px-3 py-4 text-us27-muted">
              {view.query ? "No submitted quizzes here contain that question text." :
                filter ? "No submitted quizzes in this range." : "Your submitted quizzes will appear here."}
            </p>
          )}
          {data?.items.length > 0 && (
            <QuizHistoryTimeline key={viewKey} items={data.items} highlightedId={openId || latestId} openId={openId}
              latestId={view.index === 0 && !view.query && !filter?.from ? latestId : undefined}
              reviewId={reviewId} onSelect={openReview} />
          )}
          {(view.cursors.length > 1 || data?.next) && (
            <HistoryPagination label="Quiz history pages" page={view.index + 1} previous={view.index > 0} next={!!data?.next}
              previousLabel="Newer quizzes" nextLabel="Older quizzes" loading={loading} onChange={changePage} />
          )}
        </div>

        {wide && (review ? (
          <div key={displayedId} className="min-w-0 motion-safe:animate-fade-in motion-safe:[animation-duration:220ms]">{review}</div>
        ) : (
          <div className="min-w-0 rounded-xl border border-us27-line bg-white p-4">
            <Heading className="font-semibold text-us27-brand">Quiz review</Heading>
            <p className="mt-1 text-us27-muted">{loading ? "Loading your latest quiz…" : "Questions will appear here when a quiz is available."}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

TopicQuizHistory.propTypes = {
  topicId: PropTypes.string.isRequired,
  userId: PropTypes.string,
  headingAs: PropTypes.oneOf(["h2", "h3", "h4"]),
  firstPage: PropTypes.shape({ data: PropTypes.object, loading: PropTypes.bool, error: PropTypes.bool, retry: PropTypes.func }),
  filter: PropTypes.shape({
    label: PropTypes.string.isRequired, recent: PropTypes.number, from: PropTypes.string, until: PropTypes.string,
    attemptId: PropTypes.string, attempt: PropTypes.object,
  }),
  onClearFilter: PropTypes.func,
};
