import { useEffect, useLayoutEffect, useRef, useState } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import { ArrowLeft, Bookmark, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { API_BASE_URL } from "../util/serverConfig";
import { HomeButton } from "./homepage/HomeControls";
import { focus } from "./homepage/ui";
import { DESKTOP_NAV_QUERY } from "./navigation/navigationModel";
import BookmarkQuestionReader, { RemoveBookmarkDialog } from "./quiz/BookmarkQuestionReader";
import { QUIZ_BOOKMARK_REMOVED_EVENT } from "./quiz/quizEvents";

const pageSize = 10;
const bookmarkPath = API_BASE_URL + "/quiz";
const rowId = id => "saved-question-" + id;

export default function BookmarksComponent({ userId, topicId }) {
  const token = localStorage.getItem("jwtToken");
  const [questions, setQuestions] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [request, retry] = useState(0);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [mobileReading, setMobileReading] = useState(false);
  const [removeId, setRemoveId] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");
  const listHeading = useRef(null);
  const questionHeading = useRef(null);
  const returnPoint = useRef(null);
  const focusAfterRender = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(bookmarkPath + "/fetchAllBookmarks", {
      params: { userId, topicId },
      headers: { Authorization: "Bearer " + token },
      signal: controller.signal,
      timeout: 15000,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (!Array.isArray(data?.bookmarks)) {
        setLoadError(true);
        return;
      }
      const entry = data.bookmarks.find(bookmark => bookmark?.topic?._id === topicId);
      // Older backends may omit a removed reference or return it without a question document.
      const saved = Array.isArray(entry?.questions) ? entry.questions : [];
      setQuestions(saved.filter(question =>
        typeof question?._id === "string" && typeof question.questionText === "string"));
    }).catch(() => { if (!controller.signal.aborted) setLoadError(true); });
    return () => controller.abort();
  }, [userId, topicId, token, request]);

  const term = query.trim().toLowerCase();
  const filtered = (questions ?? []).filter(question => !term ||
    [question.questionText, ...(question.options ?? []), question.explanation]
      .some(value => typeof value === "string" && value.toLowerCase().includes(term)));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visiblePage = Math.min(page, totalPages);
  const start = (visiblePage - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const selected = visible.find(question => question._id === selectedId) ?? visible[0];
  const position = selected ? start + visible.indexOf(selected) : -1;
  const mobileReaderVisible = mobileReading && Boolean(selected);

  useLayoutEffect(() => {
    const intent = focusAfterRender.current;
    if (!intent) return;
    focusAfterRender.current = null;
    if (intent === "question") {
      questionHeading.current?.focus({ preventScroll: true });
      if (!window.matchMedia(DESKTOP_NAV_QUERY).matches) {
        questionHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
      }
      return;
    }
    const target = intent === "return" && returnPoint.current?.id
      ? document.getElementById(rowId(returnPoint.current.id))
      : null;
    (target ?? listHeading.current)?.focus({ preventScroll: true });
    if (intent === "list") listHeading.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (intent === "return" && returnPoint.current) {
      window.scrollTo({ top: returnPoint.current.scroll, behavior: "instant" });
    }
  });

  function changePage(nextPage) {
    focusAfterRender.current = "list";
    setPage(nextPage);
    setSelectedId(null);
  }

  function openBookmark(id) {
    if (!window.matchMedia(DESKTOP_NAV_QUERY).matches) {
      returnPoint.current = { id, page: visiblePage, scroll: window.scrollY };
      focusAfterRender.current = "question";
      setMobileReading(true);
    }
    setSelectedId(id);
  }

  function backToBookmarks() {
    focusAfterRender.current = "return";
    setPage(returnPoint.current?.page ?? visiblePage);
    setSelectedId(returnPoint.current?.id ?? null);
    setMobileReading(false);
  }

  function moveTo(index) {
    const question = filtered[index];
    if (!question) return;
    focusAfterRender.current = "question";
    setPage(Math.floor(index / pageSize) + 1);
    setSelectedId(question._id);
  }

  async function removeBookmark() {
    if (!removeId || removing) return;
    setRemoving(true);
    setRemoveError("");
    try {
      await axios.delete(bookmarkPath + "/removeBookmark", {
        data: { userId, topicId, questionId: removeId },
        headers: { Authorization: "Bearer " + token },
        timeout: 15000,
      });
      if (localStorage.getItem("jwtToken") !== token) return;
      const remaining = filtered.length - 1;
      focusAfterRender.current = remaining > 0 ? "question" : "list";
      if (remaining === 0) setMobileReading(false);
      setQuestions(items => items.filter(question => question._id !== removeId));
      setSelectedId((filtered[position + 1] ?? filtered[position - 1])?._id ?? null);
      setPage(remaining > 0 ? Math.floor(Math.min(position, remaining - 1) / pageSize) + 1 : 1);
      setRemoveId(null);
      window.dispatchEvent(new CustomEvent(QUIZ_BOOKMARK_REMOVED_EVENT, {
        detail: { userId, topicId, questionId: removeId },
      }));
    } catch (error) {
      setRemoveError(error.response?.status === 405
        ? "Bookmark changes are unavailable in this read-only preview."
        : "Couldn’t confirm removal. Try again.");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section aria-labelledby="saved-questions-heading" className="study-surface min-w-0 text-us27-ink">
      <div className={mobileReaderVisible ? "max-lg:hidden" : undefined}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-us27-line pb-3 sm:pb-4">
          <div className="flex min-h-11 min-w-0 items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-yellow-100 text-us27-brand">
              <Bookmark aria-hidden="true" className="size-4" />
            </span>
            <h2 id="saved-questions-heading" ref={listHeading} tabIndex={-1}
              className={"rounded-sm text-lg font-semibold text-us27-brand sm:text-xl " + focus}>Saved questions</h2>
            {questions && <span className="rounded-md bg-slate-100 px-2 py-1 text-sm font-medium tabular-nums text-us27-muted">
              <span className="sr-only">Saved count </span>{questions.length}
            </span>}
          </div>
          {questions?.length > 0 && <label className="relative w-full sm:w-72">
            <span className="sr-only">Search saved questions</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-us27-muted" />
            <input type="search" placeholder="Search saved questions" value={query}
              className={"min-h-11 w-full rounded-lg border border-us27-line bg-white py-2 pl-9 pr-3 text-base text-us27-ink sm:text-sm " + focus}
              onChange={event => { setQuery(event.target.value); setPage(1); setSelectedId(null); }} />
          </label>}
        </div>
      </div>

      {loadError && <div role="alert" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        <p>Couldn’t load your bookmarks.</p>
        <HomeButton className="mt-3" onClick={() => { setLoadError(false); retry(value => value + 1); }}>Try again</HomeButton>
      </div>}
      {!questions && !loadError && <p role="status" className="py-6 text-sm text-us27-muted">Loading saved questions…</p>}
      {questions && filtered.length === 0 && (
        <div className="mt-4 rounded-xl bg-slate-50 px-4 py-6 sm:px-6">
          <p className="font-semibold text-us27-brand">{questions.length ? "No matching bookmarks" : "No saved questions yet"}</p>
          <p className="mt-1 text-sm text-us27-muted">{questions.length
            ? "Try a different search or clear it to see all saved questions."
            : "Use Bookmark question during practice to save a question for revision."}</p>
          {questions.length > 0 && <HomeButton className="mt-3" onClick={() => { setQuery(""); setPage(1); }}>Clear search</HomeButton>}
        </div>
      )}
      {selected && (
        <div className="min-w-0 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6 lg:pt-4 xl:gap-8">
          <div className={"min-w-0 " + (mobileReaderVisible ? "max-lg:hidden" : "")}>
            <p aria-live="polite" className="px-1 py-3 text-sm tabular-nums text-us27-muted">
              {start + 1}–{start + visible.length} of {filtered.length}
            </p>
            <ul aria-label="Saved questions" className="divide-y divide-us27-line border-y border-us27-line">
              {visible.map((question, index) => (
                <li key={question._id} className="min-w-0">
                  <button id={rowId(question._id)} type="button"
                    aria-current={question._id === selected._id ? "true" : undefined}
                    onClick={() => openBookmark(question._id)}
                    className={"group flex min-h-14 w-full min-w-0 items-center gap-3 px-2 py-3 text-left hover:bg-slate-50 lg:rounded-lg lg:px-3 lg:aria-[current=true]:bg-yellow-50 " + focus}>
                    <span className="grid size-7 shrink-0 place-items-center rounded-md bg-slate-100 text-xs font-medium tabular-nums text-us27-muted lg:group-aria-[current=true]:bg-yellow-100 lg:group-aria-[current=true]:text-us27-brand">
                      {start + index + 1}
                    </span>
                    <span className="study-copy line-clamp-2 min-w-0 flex-1 text-sm font-medium leading-snug [overflow-wrap:anywhere] sm:text-base">
                      {question.questionText}
                    </span>
                    <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-us27-muted" />
                  </button>
                </li>
              ))}
            </ul>
            {totalPages > 1 && <nav aria-label="Bookmark pages" className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <HomeButton disabled={visiblePage === 1} onClick={() => changePage(visiblePage - 1)}>
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous page
              </HomeButton>
              <HomeButton disabled={visiblePage === totalPages} onClick={() => changePage(visiblePage + 1)}>
                Next page <ChevronRight aria-hidden="true" className="size-4" />
              </HomeButton>
            </nav>}
          </div>
          <div className={"min-w-0 lg:sticky lg:top-4 lg:block lg:self-start " + (mobileReaderVisible
            ? "motion-safe:transition-[transform,opacity] motion-safe:duration-200 motion-safe:max-lg:[@starting-style]:translate-x-2 motion-safe:max-lg:[@starting-style]:opacity-0"
            : "hidden")}>
            <HomeButton variant="text" className="mb-3 lg:hidden" onClick={backToBookmarks}>
              <ArrowLeft aria-hidden="true" className="size-4" /> Back to bookmarks
            </HomeButton>
            <BookmarkQuestionReader key={selected._id} question={selected} headingRef={questionHeading}
              position={position} total={filtered.length} onMove={moveTo} onRemove={() => setRemoveId(selected._id)} />
          </div>
        </div>
      )}

      {removeId && <RemoveBookmarkDialog removing={removing} error={removeError}
        onCancel={() => { setRemoveId(null); setRemoveError(""); }} onConfirm={removeBookmark} />}
    </section>
  );
}

BookmarksComponent.propTypes = {
  userId: PropTypes.string.isRequired,
  topicId: PropTypes.string.isRequired,
};

