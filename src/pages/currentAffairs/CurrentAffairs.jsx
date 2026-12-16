import { pageFrame } from "../../components/layout/pageFrame";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import PropTypes from "prop-types";
import { useSearchParams } from "react-router-dom";
import { currentToken, readSession, SESSION_CHANGED } from "../../auth/session";
import PageHeader from "./components/PageHeader";
import BrowseToolbar from "./components/BrowseToolbar";
import ReadingSummary from "./components/ReadingSummary";
import AffairsList from "./components/AffairsList";
import ArticleReader from "./components/ArticleReader";
import ReaderArticleList from "./components/ReaderArticleList";
import ResumeLoading from "./components/ResumeLoading";
import SkeletonList from "./components/SkeletonList";
import EmptyState from "./components/EmptyState";
import PaginationBar from "./components/PaginationBar";
import useReadingProgress from "./hooks/useReadingProgress";
import useReaderHistory from "./hooks/useReaderHistory";
import useReaderTransition from "./hooks/useReaderTransition";
import { PAGE_LIMIT, searchTerm } from "./hooks/useAffairsFeed";
import useCurrentAffairsFeed from "./hooks/useCurrentAffairsFeed";
import { rememberMonthCoverage } from "./utils/monthCoverage";
import {
  fetchMonths,
  fetchBookmarks,
  toggleBookmark,
  resumeReading,
} from "./api/currentAffairsApi";
const actionClass =
  "min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 disabled:opacity-50";
function subscribeSession(listener) {
  window.addEventListener(SESSION_CHANGED, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(SESSION_CHANGED, listener);
    window.removeEventListener("storage", listener);
  };
}
export default function CurrentAffairs() {
  const token = useSyncExternalStore(
      subscribeSession,
      currentToken,
      () => null,
    ),
    session = readSession(token);
  const [params] = useSearchParams();
  const view = params.get("view");
  const startingView = view === "latest" || view === "saved" ? view : "";
  if (!session)
    return (
      <div className="bg-white">
        <PageHeader />
        <EmptyState
          title="Please login to access Current Affairs"
          desc="This module is available for logged-in users only."
        />
      </div>
    );
  return (
    <AffairsWorkspace
      key={session.userId + ":" + startingView}
      owner={session.userId}
      token={token}
      startingView={startingView}
    />
  );
}
function AffairsWorkspace({ owner, token, startingView }) {
  const [filters, setFilters] = useState({
    monthKey: "",
    type: startingView === "saved" ? "__BOOKMARKS__" : "",
    search: "",
    readMode: "all",
    priority: "",
    initialPage: 1,
    loadKey: 0,
    initialData: null,
    initialToken: null,
  });
  const { monthKey, type, search, readMode } = filters;
  const [revisionAvailable, setRevisionAvailable] = useState(null);
  const [priorityAvailable, setPriorityAvailable] = useState(false);
  const priority = priorityAvailable ? filters.priority : "";
  const [months, setMonths] = useState([]),
    [monthsLoading, setMonthsLoading] = useState(true),
    [monthsError, setMonthsError] = useState("");
  const [bookmarks, setBookmarks] = useState([]),
    [bookmarksReady, setBookmarksReady] = useState(false),
    [bookmarkError, setBookmarkError] = useState("");
  const [bookmarkBusy, setBookmarkBusy] = useState(false),
    bookmarkLock = useRef(false);
  const [openItem, setOpenItem] = useState(null),
    [readerPage, setReaderPage] = useState(null),
    [readerBusy, setReaderBusy] = useState(false),
    [navError, setNavError] = useState("");
  const [sidebar, setSidebar] = useState(null);
  const [pendingResume, setPendingResume] = useState(null),
    [notice, setNotice] = useState("");
  const [resumeBusy, setResumeBusy] = useState(false),
    [resumeProblem, setResumeProblem] = useState(null);
  const [checkingResume, setCheckingResume] = useState(!startingView);
  const startupDecided = useRef(Boolean(startingView));
  const resumeController = useRef(null);
  const readerEpoch = useRef(0),
    readerLock = useRef(false),
    failedDirection = useRef(1),
    opener = useRef(null),
    listStart = useRef(null);
  const readerSet = useRef(null),
    readerMonths = useRef(new Map()),
    savedSetController = useRef(null),
    savedSetPromise = useRef(null),
    listScroll = useRef(null),
    restoreBrowse = useRef(null),
    readerSurface = useRef(null),
    readNextLock = useRef(false);
  const alive = useRef(true),
    metadataSequence = useRef({ months: 0, bookmarks: 0 });
  const {
    data: reading,
    initialReady,
    persistent,
    phase: syncPhase,
    error: syncError,
    pending: syncPending,
    canSync,
    syncNow,
    toggle: toggleRead,
    markRead,
    remember,
  } = useReadingProgress(owner, token);
  const feed = useCurrentAffairsFeed({
    owner,
    token,
    ...filters,
    priority,
    revisionAvailable,
    marks: reading.marks,
  });
  const cancelFeed = feed.cancel;
  const peekSavedSet = feed.peekSavedSet;
  const modernResume = feed.resume;
  const data = feed.data,
    pagination = data?.pagination || {
      page: 1,
      limit: PAGE_LIMIT,
      total: 0,
      hasMore: false,
    };
  const bookmarkIds = new Set(
    bookmarks
      .map((item) => (typeof item === "string" ? item : item.sanityId))
      .filter(Boolean),
  );
  const bookmarkMonths = new Map(bookmarks.filter(item => item?.sanityId && item.monthKey).map(item => [item.sanityId, item.monthKey]));
  const items = (data?.items || []).filter(
    (item) =>
      type !== "__BOOKMARKS__" || !bookmarksReady || bookmarkIds.has(item._id),
  );
  const readerItems = readerPage?.items || items;
  const readerPagination = readerPage?.pagination || pagination;
  const sidebarItems = sidebar?.page?.items ?? readerItems;
  const sidebarPagination = sidebar?.page?.pagination ?? readerPagination;
  const monthTitle =
    months.find((month) => month.monthKey === monthKey)?.title || "";
  const valid = useCallback(
    () => alive.current && currentToken() === token,
    [token],
  );
  const { switchView, cancelTransition } = useReaderTransition(readerSurface, valid);
  const unfilteredMonth = monthKey && !type && !priority && !searchTerm(search) ? monthKey : "";
  useEffect(() => {
    if (!valid() || !unfilteredMonth || !data || feed.error) return;
    const catalog = data.catalog;
    if (catalog?.scope.monthKey === unfilteredMonth && !catalog.scope.type && !catalog.scope.query && !catalog.scope.priority) {
      rememberMonthCoverage(token, unfilteredMonth, catalog.ids, catalog.expires);
    } else if (!catalog && data.pagination.page === 1 && !data.pagination.hasMore && data.items.length === data.pagination.total) {
      const ids = data.items.map(item => item._id);
      if (ids.every(Boolean) && new Set(ids).size === ids.length) rememberMonthCoverage(token, unfilteredMonth, ids);
    }
  }, [data, unfilteredMonth, feed.error, token, valid]);
  const captureReader = useCallback(
    (page, element = null) => {
      listScroll.current = window.scrollY;
      opener.current = element;
      readerSet.current = peekSavedSet();
      readerMonths.current = new Map(
        bookmarks
          .filter((bookmark) => bookmark?.sanityId && bookmark.monthKey)
          .map((bookmark) => [bookmark.sanityId, bookmark.monthKey]),
      );
      setReaderPage(page);
    },
    [bookmarks, peekSavedSet],
  );
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      resumeController.current?.abort();
      savedSetController.current?.abort();
    };
  }, []);
  useLayoutEffect(() => {
    const previous = restoreBrowse.current;
    if (openItem || !previous || !valid()) return;
    restoreBrowse.current = null;
    const target = previous.opener?.getClientRects().length ? previous.opener : listStart.current;
    target?.focus({ preventScroll: true });
    if (previous.top !== null) window.scrollTo({ top: previous.top, behavior: "instant" });
  }, [openItem, valid]);
  useEffect(() => {
    cancelTransition();
    restoreBrowse.current = null;
    resumeController.current?.abort();
    savedSetController.current?.abort();
    readerSet.current = null;
    savedSetPromise.current = null;
    readerMonths.current.clear();
    readerEpoch.current++;
    readerLock.current = false;
    setResumeBusy(false);
    setPendingResume(null);
    setOpenItem(null);
    setReaderPage(null);
    setSidebar(null);
    setReaderBusy(false);
    setResumeProblem(null);
    setFilters((previous) => ({
      ...previous,
      initialData: null,
      initialToken: null,
    }));
  }, [token, cancelTransition]);
  const loadMonths = useCallback(
    async (signal) => {
      const seq = ++metadataSequence.current.months;
      setMonthsLoading(true);
      setMonthsError("");
      try {
        const result = await fetchMonths({ signal, features: true });
        if (!valid() || seq !== metadataSequence.current.months) return;
        setMonths(result.months);
        setRevisionAvailable(result.revision);
        setPriorityAvailable(result.revision && result.priorityRevision);
      } catch {
        if (
          valid() &&
          !signal?.aborted &&
          seq === metadataSequence.current.months
        ) {
          setMonthsError("Could not load months. Please retry.");
          setRevisionAvailable(false);
          setPriorityAvailable(false);
        }
      } finally {
        if (valid() && seq === metadataSequence.current.months)
          setMonthsLoading(false);
      }
    },
    [valid],
  );
  const loadBookmarks = useCallback(
    async (signal) => {
      const seq = ++metadataSequence.current.bookmarks;
      setBookmarkError("");
      try {
        const result = await fetchBookmarks({ signal });
        if (valid() && seq === metadataSequence.current.bookmarks) {
          setBookmarks(result);
          setBookmarksReady(true);
          return true;
        }
      } catch {
        if (
          valid() &&
          !signal?.aborted &&
          seq === metadataSequence.current.bookmarks
        ) {
          setBookmarksReady(false);
          setBookmarkError(
            "Bookmarks could not be loaded. Reload before changing them.",
          );
        }
      }
    },
    [valid],
  );
  useEffect(() => {
    const abort = new AbortController();
    loadMonths(abort.signal);
    loadBookmarks(abort.signal);
    return () => abort.abort();
  }, [loadMonths, loadBookmarks]);
  const changeFilters = (patch) => {
    startupDecided.current = true;
    setCheckingResume(false);
    resumeController.current?.abort();
    setResumeBusy(false);
    setResumeProblem(null);
    feed.cancel();
    savedSetController.current?.abort();
    readerSet.current = null;
    savedSetPromise.current = null;
    readerMonths.current.clear();
    readerEpoch.current++;
    readerLock.current = false;
    setOpenItem(null);
    setReaderPage(null);
    setSidebar(null);
    setReaderBusy(false);
    setNavError("");
    setPendingResume(null);
    setNotice("");
    setFilters((previous) => ({
      ...previous,
      ...patch,
      initialPage: 1,
      initialData: null,
    }));
  };
  function itemMonth(item) {
    if (type !== "__BOOKMARKS__") return monthKey;
    return (
      item.monthKey ||
      bookmarkMonths.get(item._id) ||
      reading.marks[item._id]?.monthKey ||
      readerMonths.current.get(item._id) ||
      null
    );
  }
  function mark(item) {
    toggleRead(item._id, itemMonth(item));
  }
  function cancelPendingResume() {
    startupDecided.current = true;
    setCheckingResume(false);
    if (!resumeBusy && !pendingResume) return;
    resumeController.current?.abort();
    readerEpoch.current++;
    setResumeBusy(false);
    setPendingResume(null);
    setResumeProblem(null);
  }
  function openArticle(item, element, page = pagination.page) {
    const show = () => {
      cancelPendingResume();
      if (!openItem) captureReader({ items, pagination }, element);
      setOpenItem(item);
      setSidebar(null);
      setNavError("");
      remember({
        articleId: item._id,
        title: item.title.slice(0, 240),
        monthKey,
        type,
        query: searchTerm(search),
        ...(feed.revision && priority ? { priority } : {}),
        ...(feed.revision && readMode !== "all" ? { readMode } : {}),
        page,
      });
    };
    if (openItem) show();
    else switchView("open", show);
  }
  function closeReader() {
    savedSetController.current?.abort();
    readerEpoch.current++;
    const viewport = document.scrollingElement;
    // Use a live slide if the reader is too short to capture the restored list position.
    const capture = !viewport || !readerSurface.current ||
      readerSurface.current.clientHeight >= viewport.clientHeight ||
      (listScroll.current ?? 0) <= viewport.scrollHeight - viewport.clientHeight + 2;
    switchView("close", () => {
      readerSet.current = null;
      savedSetPromise.current = null;
      readerMonths.current.clear();
      restoreBrowse.current = { opener: opener.current, top: listScroll.current };
      opener.current = null;
      listScroll.current = null;
      if (readerLock.current || readerBusy) feed.cancel();
      readerLock.current = false;
      setReaderBusy(false);
      setReaderPage(null);
      setSidebar(null);
      setOpenItem(null);
      setNavError("");
    }, { capture });
  }
  const backToArticles = useReaderHistory(!!openItem, closeReader);
  async function ensureSavedSet() {
    if (readerSet.current) return readerSet.current;
    if (savedSetPromise.current) return savedSetPromise.current;
    const controller = new AbortController(),
      epoch = readerEpoch.current;
    savedSetController.current = controller;
    const pending = feed
      .readSavedSet(controller.signal)
      .then((all) => {
        if (
          !valid() ||
          controller.signal.aborted ||
          epoch !== readerEpoch.current ||
          !all
        )
          return null;
        readerSet.current = all;
        readerMonths.current = new Map(
          bookmarks
            .filter((bookmark) => bookmark?.sanityId && bookmark.monthKey)
            .map((bookmark) => [bookmark.sanityId, bookmark.monthKey]),
        );
        return all;
      })
      .catch((error) => {
        if (controller.signal.aborted) return null;
        throw error;
      });
    savedSetPromise.current = pending;
    try {
      return await pending;
    } finally {
      if (savedSetPromise.current === pending) savedSetPromise.current = null;
    }
  }
  function readSessionPage(page, selection) {
    if (feed.revision) {
      const controller = new AbortController();
      savedSetController.current = controller;
      return feed.readReaderPage(page, selection.map(item => item._id), controller.signal);
    }
    const start = (page - 1) * PAGE_LIMIT;
    return {
      items: selection.slice(start, start + PAGE_LIMIT),
      pagination: { page, limit: PAGE_LIMIT, total: selection.length, hasMore: start + PAGE_LIMIT < selection.length },
    };
  }
  async function browseSidebar(page) {
    if (readerLock.current || !openItem || page < 1) return;
    if (page === readerPagination.page) {
      setSidebar(null);
      return;
    }
    const epoch = readerEpoch.current;
    const previousPage = sidebar?.page;
    const isCurrent = () => valid() && epoch === readerEpoch.current;
    readerLock.current = true;
    setSidebar({ page: previousPage, loading: true });
    try {
      let result;
      if (feed.revision || type === "__BOOKMARKS__") {
        const selection = await ensureSavedSet();
        if (!isCurrent() || !selection) return;
        result = await readSessionPage(page, selection);
      } else {
        result = await feed.loadPage(page, { requireItems: true, updateList: false });
      }
      if (!isCurrent()) return;
      if (!result?.items.length) throw new Error("Article page is unavailable");
      setSidebar({ page: result });
    } catch (error) {
      if (isCurrent()) setSidebar({
        page: previousPage,
        error: error.response?.status === 405
          ? "This article batch is unavailable in the local account preview."
          : "Could not load that page. Try again.",
      });
    } finally {
      if (isCurrent()) {
        readerLock.current = false;
        setSidebar(current => current?.loading ? { ...current, loading: false } : current);
      }
    }
  }
  async function moveSavedReader(direction) {
    const epoch = readerEpoch.current;
    readerLock.current = true;
    setReaderBusy(true);
    setNavError("");
    failedDirection.current = direction;
    try {
      const all = await ensureSavedSet();
      if (!valid() || epoch !== readerEpoch.current || !all) return;
      const position = all.findIndex((item) => item._id === openItem._id);
      if (position < 0) throw new Error("Saved set changed");
      const target = position + direction;
      const next = all[target];
      if (!next) return;
      const page = Math.floor(target / PAGE_LIMIT) + 1;
      const currentPageItem = readerItems.find((item) => item._id === next._id);
      if (currentPageItem && page === readerPagination.page) {
        openArticle(currentPageItem, null, page);
        return;
      }
      const result = await readSessionPage(page, all);
      if (!valid() || epoch !== readerEpoch.current) return;
      const article = result.items.find(item => item._id === next._id);
      if (!article) throw new Error("Article is no longer available");
      setReaderPage(result);
      openArticle(article, null, page);
    } catch {
      if (valid() && epoch === readerEpoch.current)
        setNavError(
          "The saved reading set could not be loaded. Your current article remains available. Retry navigation.",
        );
    } finally {
      if (valid() && epoch === readerEpoch.current) {
        readerLock.current = false;
        setReaderBusy(false);
      }
    }
  }
  async function markReadAndNext() {
    if (!openItem || readerLock.current || readNextLock.current) return;
    readNextLock.current = true;
    try {
      if (!reading.marks[openItem._id]?.read)
        markRead(openItem._id, itemMonth(openItem));
      await moveReader(1);
    } finally {
      requestAnimationFrame(() => {
        readNextLock.current = false;
      });
    }
  }
  async function reloadBookmarks() {
    if (await loadBookmarks()) {
      feed.invalidateBookmarks();
      if (type === "__BOOKMARKS__" && !openItem)
        feed.loadPage(pagination.page, { force: true });
    }
  }
  async function moveReader(direction) {
    if (!openItem || readerLock.current) return;
    if (feed.revision || type === "__BOOKMARKS__")
      return moveSavedReader(direction);
    const index = readerItems.findIndex((item) => item._id === openItem._id);
    if (index < 0) return;
    const next = readerItems[index + direction];
    if (next) {
      openArticle(next, null, readerPagination.page);
      return;
    }
    const target = readerPagination.page + direction;
    if (target < 1 || (direction > 0 && !readerPagination.hasMore)) return;
    const epoch = readerEpoch.current;
    readerLock.current = true;
    setReaderBusy(true);
    setNavError("");
    failedDirection.current = direction;
    try {
      const result = await feed.loadPage(target, {
        force: !!navError,
        requireItems: true,
        updateList: false,
      });
      if (!valid() || epoch !== readerEpoch.current) return;
      if (!result?.items.length) {
        setNavError(
          "The next page could not be opened. Your current article is still available. Retry navigation.",
        );
        return;
      }
      setReaderPage(result);
      openArticle(
        direction > 0 ? result.items[0] : result.items[result.items.length - 1],
        null,
        result.pagination.page,
      );
    } finally {
      if (valid() && epoch === readerEpoch.current) {
        readerLock.current = false;
        setReaderBusy(false);
      }
    }
  }
  async function changeBookmark(item) {
    if (!bookmarksReady || bookmarkLock.current || !valid()) return;
    bookmarkLock.current = true;
    setBookmarkBusy(true);
    setBookmarkError("");
    try {
      if (type === "__BOOKMARKS__" && openItem && !(await ensureSavedSet()))
        return;
      const result = await toggleBookmark({
        sanityId: item._id,
        monthKey: itemMonth(item) || undefined,
        type: item.type || "MISC",
        ...(feed.revision ? { saved: !bookmarkIds.has(item._id) } : {}),
      });
      if (!valid()) return;
      if (typeof result.bookmarked !== "boolean")
        throw new Error("Unconfirmed bookmark");
      setBookmarks((previous) =>
        result.bookmarked
          ? [
              ...previous.filter(
                (bookmark) =>
                  (typeof bookmark === "string"
                    ? bookmark
                    : bookmark.sanityId) !== item._id,
              ),
              { sanityId: item._id, monthKey: itemMonth(item) },
            ]
          : previous.filter(
              (bookmark) =>
                (typeof bookmark === "string"
                  ? bookmark
                  : bookmark.sanityId) !== item._id,
            ),
      );
      feed.invalidateBookmarks({
        sanityId: item._id,
        bookmarked: result.bookmarked,
      });
    } catch {
      if (valid()) {
        setBookmarksReady(false);
        setBookmarkError(
          "Bookmark change could not be confirmed. Reload bookmarks before retrying.",
        );
      }
    } finally {
      bookmarkLock.current = false;
      if (valid()) setBookmarkBusy(false);
    }
    // A successful acknowledgement is authoritative. Do not refetch bookmarks after every click.
  }
  const continueReading = useCallback(
    async (location = reading.last) => {
      if (!location || resumeBusy) return;
      resumeController.current?.abort();
      const abort = new AbortController();
      resumeController.current = abort;
      cancelFeed();
      savedSetController.current?.abort();
      readerSet.current = null;
      savedSetPromise.current = null;
      readerMonths.current.clear();
      const epoch = ++readerEpoch.current;
      readerLock.current = false;
      setOpenItem(null);
      setReaderPage(null);
      setSidebar(null);
      setReaderBusy(false);
      setPendingResume(null);
      setNotice("");
      setResumeProblem(null);
      setResumeBusy(true);
      try {
        const requested = priorityAvailable ? location : { ...location, priority: undefined };
        const result = await (modernResume || resumeReading)(requested, {
          token,
          signal: abort.signal,
        });
        if (!valid() || epoch !== readerEpoch.current) return;
        if (result.status === "filter_changed") {
          setResumeProblem({
            kind: "filter",
            location,
            month: result.month,
            reason: result.reason,
            message:
              result.reason === "reading-status"
                ? "This article no longer matches the saved reading status. Your progress is unchanged."
                : result.reason === "priority"
                  ? "This article is no longer marked high priority."
                  : "This article moved or no longer matches your saved filters.",
          });
          return;
        }
        if (
          result.month &&
          !months.some((month) => month.monthKey === result.month.monthKey)
        )
          setMonths((previous) => [...previous, result.month]);
        const restored = {
          ...location,
          monthKey: result.monthKey,
          type: result.type,
          query: result.q,
          readMode: modernResume ? result.readMode || "all" : "all",
          priority: priorityAvailable ? result.priority || "" : "",
          page: result.pagination.page,
        };
        setPendingResume(restored);
        setFilters((previous) => ({
          monthKey: restored.monthKey,
          type: restored.type,
          search: restored.query,
          readMode: restored.readMode,
          priority: restored.priority,
          initialPage: restored.page,
          loadKey: previous.loadKey + 1,
          initialData: result,
          initialToken: token,
        }));
      } catch (error) {
        if (valid() && !abort.signal.aborted && epoch === readerEpoch.current)
          setResumeProblem({
            kind:
              error.response?.data?.code === "ARTICLE_UNAVAILABLE"
                ? "unavailable"
                : "network",
            location,
            message:
              error.response?.data?.code === "ARTICLE_UNAVAILABLE"
                ? "This article is no longer available. Your other reading progress is unchanged."
                : "Could not reopen this article. Your reading location is saved; please retry.",
          });
      } finally {
        if (valid() && epoch === readerEpoch.current) setResumeBusy(false);
      }
    },
    [reading.last, resumeBusy, cancelFeed, valid, token, months, modernResume, priorityAvailable],
  );
  // Decide once per visit, after account/local progress has been merged. Later
  // syncs and cross-tab updates must never interrupt the reader's current choice.
  useEffect(() => {
    if (
      startupDecided.current ||
      !initialReady ||
      revisionAvailable === null ||
      !valid()
    )
      return;
    startupDecided.current = true;
    setCheckingResume(false);
    if (reading.last) continueReading(reading.last);
  }, [initialReady, valid, reading.last, continueReading, revisionAvailable]);
  useEffect(() => {
    if (
      checkingResume ||
      resumeBusy ||
      pendingResume ||
      monthKey ||
      !months.length
    )
      return;
    setFilters((previous) => ({ ...previous, monthKey: months[0].monthKey }));
  }, [checkingResume, resumeBusy, pendingResume, monthKey, months]);
  function browseLatest() {
    changeFilters({ monthKey: months[0]?.monthKey || "", type: "", search: "", readMode: "all", priority: "" });
    requestAnimationFrame(() =>
      listStart.current?.focus({ preventScroll: true }),
    );
  }
  useEffect(() => {
    if (
      !pendingResume ||
      monthKey !== pendingResume.monthKey ||
      type !== pendingResume.type ||
      searchTerm(search) !== pendingResume.query ||
      priority !== pendingResume.priority
    )
      return;
    if (feed.error && !filters.initialData) {
      setPendingResume(null);
      return;
    }
    if (
      !data ||
      feed.loading ||
      data.pagination.page !== pendingResume.page ||
      (filters.initialData && data !== filters.initialData)
    )
      return;
    const item = data.items.find(
      (article) => article._id === pendingResume.articleId,
    );
    if (item) {
      captureReader({ items: data.items, pagination: data.pagination });
      setOpenItem(item);
      remember({ ...pendingResume, title: item.title.slice(0, 240) });
    } else
      setNotice(
        "That article has moved or is no longer available. The saved page is shown below.",
      );
    setPendingResume(null);
  }, [
    pendingResume,
    captureReader,
    filters.initialData,
    data,
    feed.loading,
    feed.error,
    monthKey,
    type,
    search,
    priority,
    remember,
  ]);
  const readCount =
    type === "__BOOKMARKS__"
      ? [...bookmarkIds].filter((id) => reading.marks[id]?.read).length
      : Object.values(reading.marks).filter(
          (mark) => mark.read && mark.monthKey === monthKey,
        ).length;
  const readingStatus = readMode === "unread" ? "Unread" : readMode === "read" ? "Read" : "";
  const sidebarScope = [
    readingStatus,
    priority === "HIGH" ? "High priority" : "",
    type === "PIB" ? "PIB" : type === "MISC" ? "Misc" : "",
    searchTerm(search) ? "Search results" : "",
  ].filter(Boolean).join(" · ");
  const index = openItem
    ? (readerSet.current || readerItems).findIndex(
        (item) => item._id === openItem._id,
      )
    : -1;
  const pageTotal = Math.max(
    0,
    pagination.total - ((data?.items.length || 0) - items.length),
  );
  return (
    <div className={pageFrame + " flex flex-col overflow-x-clip bg-white " + (openItem ? "lg:pt-4" : "pb-10 pt-4 sm:pt-5")}>
      {openItem && <div className="sr-only"><PageHeader /></div>}
      <div hidden={!!openItem} className="min-w-0 bg-white">
        <PageHeader />
        {checkingResume || resumeBusy || pendingResume ? (
          <ResumeLoading
            checking={checkingResume}
            title={reading.last?.title}
            onBrowse={browseLatest}
          />
        ) : null}
        <div hidden={checkingResume || resumeBusy || !!pendingResume}>
          <BrowseToolbar
            months={months}
            monthKey={monthKey}
            monthTitle={monthTitle}
            monthsLoading={monthsLoading}
            onMonthChange={(value) =>
              changeFilters({ monthKey: value, type: type === "__BOOKMARKS__" ? "" : type })
            }
            type={type}
            onTypeChange={(value) => changeFilters({ type: value })}
            bookmarkCount={bookmarksReady ? bookmarkIds.size : null}
            search={search}
            onSearchChange={(value) => changeFilters({ search: value })}
            onClearSearch={() => changeFilters({ search: "" })}
            readMode={readMode}
            onReadModeChange={(value) => changeFilters({ readMode: value })}
            revisionAvailable={!!feed.revision}
            priorityAvailable={priorityAvailable && !!feed.revision}
            priority={priority}
            onPriorityChange={(value) => changeFilters({ priority: value })}
          />
          {feed.revisionNotice && (
            <p role="status" className="my-2 text-xs leading-5 text-slate-500">
              {feed.revisionNotice}
            </p>
          )}
          {monthsError && (
            <div
              role="alert"
              className="mx-2 my-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm"
            >
              {monthsError}{" "}
              <button className={actionClass} onClick={() => loadMonths()}>
                Retry months
              </button>
            </div>
          )}
          {!!monthKey && (
            <ReadingSummary
              readCount={readCount}
              counts={feed.revision ? feed.counts : undefined}
              last={reading.last}
              lastMonth={
                months.find((month) => month.monthKey === reading.last?.monthKey)
                  ?.title ||
                reading.last?.monthKey ||
                ""
              }
              phase={syncPhase}
              persistent={persistent}
              error={syncError}
              pending={syncPending}
              canSync={canSync}
              onSync={syncNow}
              onContinue={() => continueReading()}
              continueDisabled={
                monthsLoading || resumeBusy || !!pendingResume || readerBusy
              }
            />
          )}
          {resumeProblem && (
            <div
              role="alert"
              className="mx-2 my-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
            >
              <p>{resumeProblem.message}</p>
              {resumeProblem.kind === "network" && (
                <button
                  className={actionClass + " mt-2"}
                  onClick={() => continueReading(resumeProblem.location)}
                >
                  Retry Continue reading
                </button>
              )}
              {resumeProblem.kind === "filter" && (
                <button
                  className={actionClass + " mt-2"}
                  onClick={() =>
                    continueReading(
                      resumeProblem.reason === "reading-status"
                        ? { ...resumeProblem.location, readMode: "all" }
                        : resumeProblem.reason === "priority"
                          ? { ...resumeProblem.location, priority: "" }
                          : {
                              ...resumeProblem.location,
                              monthKey: resumeProblem.month.monthKey,
                              type: "",
                              query: "",
                              readMode: "all",
                              priority: "",
                            },
                    )
                  }
                >
                  {resumeProblem.reason === "reading-status"
                    ? "Open without read filter"
                    : resumeProblem.reason === "priority"
                      ? "Open with all priorities"
                      : "Open in its month"}
                </button>
              )}
            </div>
          )}
          {notice && (
            <p
              role="status"
              className="mx-2 my-2 rounded-lg bg-sky-50 p-3 text-sm text-sky-900"
            >
              {notice}
            </p>
          )}
          {bookmarkError && (
            <div
              role="alert"
              className="mx-2 my-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm"
            >
              {bookmarkError}{" "}
              <button className={actionClass} onClick={reloadBookmarks}>
                Reload bookmarks
              </button>
            </div>
          )}
          <div
            ref={listStart}
            tabIndex={-1}
            className="scroll-mt-4 break-words text-xs text-slate-600 outline-none"
          >
            {data && (searchTerm(search) || type || priority || readMode !== "all") && (
              <p className="pt-2">
                {pageTotal} {pageTotal === 1 ? "result" : "results"}
                {type === "__BOOKMARKS__" && " · Saved across all months"}
                {searchTerm(search) && " · " + searchTerm(search)}
                {feed.changed && " · At last update"}
              </p>
            )}
          </div>
          {feed.error && (
            <div
              role="alert"
              className="mx-2 my-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm"
            >
              {feed.error.message}
              {data && feed.error.page !== pagination.page
                ? " Still showing page " + pagination.page + "."
                : ""}
              <button
                type="button"
                className={actionClass + " ml-2"}
                onClick={() => feed.loadPage(feed.error.page, { force: true })}
              >
                Retry articles
              </button>
              {feed.useLegacy && (
                <button
                  type="button"
                  className={actionClass + " ml-2"}
                  onClick={() => {
                    feed.useLegacy();
                    changeFilters({ readMode: "all", priority: "" });
                  }}
                >
                  Browse without revision filters
                </button>
              )}
            </div>
          )}
          {feed.changed && (
            <div
              role="status"
              className="my-2 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-sm text-indigo-950"
            >
              <p>
                Reading or saved status changed. Update this result set when you
                are ready.
              </p>
              <button
                type="button"
                disabled={feed.loading}
                onClick={() => feed.loadPage(pagination.page)}
                className={actionClass}
              >
                Update results
              </button>
            </div>
          )}
          <div aria-busy={feed.loading}>
            {!data && feed.loading ? (
              <SkeletonList />
            ) : items.length ? (
              <>
                {feed.loading && !openItem && (
                  <p role="status" className="mx-3 py-2 text-sm text-slate-500">
                    Loading articles...
                  </p>
                )}
                <AffairsList
                  items={items}
                  onOpen={openArticle}
                  bookmarkIds={bookmarkIds}
                  bookmarkMonths={type === "__BOOKMARKS__" ? bookmarkMonths : null}
                  onToggleBookmark={changeBookmark}
                  marks={reading.marks}
                  onToggleRead={mark}
                  disabled={feed.loading}
                  bookmarkDisabled={!bookmarksReady || bookmarkBusy}
                />
              </>
            ) : data && !feed.error ? (
              <EmptyState
                title={
                  type === "__BOOKMARKS__"
                    ? searchTerm(search)
                      ? "No saved articles match"
                      : "No saved articles yet"
                    : priority === "HIGH" ? "No high-priority articles in this selection" : "No items found"
                }
                desc={
                  searchTerm(search)
                    ? "Try a different keyword, or clear search."
                    : type === "__BOOKMARKS__"
                      ? "Use Save beside an article to keep it here for revision."
                      : "Try another month or switch the type filter."
                }
              />
            ) : null}
          </div>
          {data && (
            <PaginationBar
              {...pagination}
              total={pageTotal}
              loading={feed.loading}
              onPageChange={async (page) => {
                cancelPendingResume();
                const result = await feed.loadPage(page);
                if (result)
                  listStart.current?.scrollIntoView({
                    block: "start",
                    behavior: "smooth",
                  });
              }}
            />
          )}
        </div>
      </div>
      {openItem && (
        <div
          ref={readerSurface}
          className="min-w-0 bg-white motion-safe:[view-transition-name:current-affairs-reader] lg:grid lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] lg:items-start lg:gap-6 xl:gap-8"
        >
          <ReaderArticleList
            items={sidebarItems}
            pagination={sidebarPagination}
            scope={sidebarScope}
            articleId={openItem._id}
            title={type === "__BOOKMARKS__" ? "Saved articles" : monthTitle}
            marks={reading.marks}
            busy={readerBusy || !!sidebar?.loading}
            error={sidebar?.error}
            onPageChange={browseSidebar}
            onSelect={(article) => {
              if (readerLock.current) return;
              if (sidebar?.page) setReaderPage(sidebar.page);
              openArticle(article, null, sidebarPagination.page);
            }}
          />
          <ArticleReader
            item={openItem}
            hasPrev={readerSet.current ? index > 0 : index > 0 || readerPagination.page > 1}
            hasNext={
              readerSet.current
                ? index >= 0 && index < readerSet.current.length - 1
                : (index >= 0 && index < readerItems.length - 1) || readerPagination.hasMore
            }
            onPrev={() => moveReader(-1)}
            onNext={() => moveReader(1)}
            currentGlobalIndex={
              readerSet.current
                ? index
                : index < 0
                  ? -1
                  : (readerPagination.page - 1) * PAGE_LIMIT + index
            }
            totalItems={readerSet.current ? readerSet.current.length : readerPagination.total}
            navLoading={readerBusy}
            navigationLocked={!!sidebar?.loading}
            onClose={backToArticles}
            isRead={!!reading.marks[openItem._id]?.read}
            onToggleRead={() => mark(openItem)}
            onReadAndNext={markReadAndNext}
            isBookmarked={bookmarkIds.has(openItem._id)}
            bookmarkDisabled={!bookmarksReady || bookmarkBusy}
            bookmarkBusy={bookmarkBusy}
            bookmarkError={bookmarkError}
            onToggleBookmark={() => changeBookmark(openItem)}
            onReloadBookmarks={reloadBookmarks}
            savedSet={type === "__BOOKMARKS__"}
            setLabel={readingStatus || undefined}
            sync={{ phase: syncPhase, persistent, canSync, onSync: syncNow }}
            navError={navError}
            onRetryNavigation={() => moveReader(failedDirection.current)}
          />
        </div>
      )}
    </div>
  );
}
AffairsWorkspace.propTypes = {
  owner: PropTypes.string.isRequired,
  token: PropTypes.string.isRequired,
  startingView: PropTypes.string.isRequired,
};
