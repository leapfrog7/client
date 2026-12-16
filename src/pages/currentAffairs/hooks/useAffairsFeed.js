import { useCallback, useEffect, useRef, useState } from "react";
import { currentToken } from "../../../auth/session";
import {
  fetchMonthItems,
  fetchBookmarkedItems,
} from "../api/currentAffairsApi";
export const PAGE_LIMIT = 20;
export const searchTerm = (value) =>
  value.trim().length >= 3 ? value.trim() : "";
const TTL = 5 * 60 * 1000;
export default function useAffairsFeed({
  owner,
  token,
  monthKey,
  type,
  search,
  initialPage,
  loadKey,
  initialData,
  initialToken,
}) {
  const term = searchTerm(search),
    scope = JSON.stringify([owner, token, monthKey, type, term]);
  const [record, setRecord] = useState(null),
    [work, setWork] = useState(null),
    [failure, setFailure] = useState(null);
  const cache = useRef(new Map()),
    bookmarkCache = useRef(null),
    sequence = useRef(0),
    controller = useRef(null),
    mounted = useRef(true);
  const activeScope = useRef(scope),
    previousSearch = useRef(term);
  activeScope.current = scope;
  const cancel = useCallback((render = true) => {
    sequence.current++;
    controller.current?.abort();
    if (render && mounted.current) setWork(null);
  }, []);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancel(false);
    };
  }, [cancel]);
  useEffect(() => {
    cache.current.clear();
    bookmarkCache.current = null;
  }, [token]);
  const loadPage = useCallback(
    async (page, { force = false, requireItems = false, updateList = true } = {}) => {
      if (!monthKey) return null;
      cancel(false);
      const seq = sequence.current,
        abort = new AbortController();
      controller.current = abort;
      const valid = () =>
        mounted.current &&
        sequence.current === seq &&
        activeScope.current === scope &&
        currentToken() === token;
      if (updateList) {
        setWork({ scope, page });
        setFailure(null);
      }
      const key = scope + ":" + page;
      try {
        let data;
        const cached = cache.current.get(key);
        if (!force && cached?.expires > Date.now()) data = cached.data;
        else if (type === "__BOOKMARKS__") {
          let all;
          if (!force && bookmarkCache.current?.expires > Date.now())
            all = bookmarkCache.current.items;
          else {
            all = await fetchBookmarkedItems({ signal: abort.signal });
            if (!valid()) return null;
            bookmarkCache.current = { items: all, expires: Date.now() + TTL };
          }
          const filtered = term
            ? all.filter((item) =>
                (
                  item.title +
                  " " +
                  JSON.stringify(item.content || item.keyPoints || "")
                )
                  .toLowerCase()
                  .includes(term.toLowerCase()),
              )
            : all;
          data = {
            items: filtered.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT),
            pagination: {
              page,
              limit: PAGE_LIMIT,
              total: filtered.length,
              hasMore: page * PAGE_LIMIT < filtered.length,
            },
          };
        } else
          data = await fetchMonthItems({
            monthKey,
            type,
            q: term,
            page,
            limit: PAGE_LIMIT,
            signal: abort.signal,
          });
        if (!valid()) return null;
        const pagination = data.pagination || {};
        const normalized = {
          items: data.items,
          pagination: {
            page: Math.max(1, Number(pagination.page) || page),
            limit: PAGE_LIMIT,
            total: Math.max(0, Number(pagination.total) || 0),
            hasMore: Boolean(pagination.hasMore),
          },
        };
        if (requireItems && !normalized.items.length)
          throw new Error("The page has changed");
        cache.current.delete(key);
        cache.current.set(key, { data: normalized, expires: Date.now() + TTL });
        while (cache.current.size > 12)
          cache.current.delete(cache.current.keys().next().value);
        if (updateList) setRecord({ scope, data: normalized });
        return normalized;
      } catch (error) {
        if (updateList && valid() && !abort.signal.aborted && error.code !== "ERR_CANCELED")
          setFailure({
            scope,
            page,
            message:
              "Could not load articles. Check your connection and retry.",
          });
        return null;
      } finally {
        if (updateList && valid()) setWork(null);
      }
    },
    [monthKey, type, term, scope, token, cancel],
  );
  useEffect(() => {
    if (!monthKey) return;
    if (initialData && initialToken === token) {
      cancel(false);
      cache.current.clear();
      bookmarkCache.current = null;
      cache.current.set(scope + ":" + initialPage, {
        data: initialData,
        expires: Date.now() + TTL,
      });
      setRecord({ scope, data: initialData });
      setFailure(null);
      setWork(null);
      return;
    }
    const changedSearch = previousSearch.current !== term;
    previousSearch.current = term;
    const timer = setTimeout(
      () => loadPage(initialPage),
      changedSearch && term ? 350 : 0,
    );
    return () => {
      clearTimeout(timer);
      cancel(false);
    };
  }, [
    scope,
    initialPage,
    loadKey,
    initialData,
    initialToken,
    token,
    loadPage,
    cancel,
    monthKey,
    term,
  ]);
  const invalidateBookmarks = useCallback(() => {
    bookmarkCache.current = null;
    for (const key of cache.current.keys())
      if (key.includes('"__BOOKMARKS__"')) cache.current.delete(key);
  }, []);
  // A Saved reader holds the set it opened; later un-saves must not shift its neighbours.
  const peekSavedSet = useCallback(() => {
    if (type !== "__BOOKMARKS__" || !bookmarkCache.current) return null;
    const all = bookmarkCache.current.items;
    return term
      ? all.filter((item) =>
          (
            item.title +
            " " +
            JSON.stringify(item.content || item.keyPoints || "")
          )
            .toLowerCase()
            .includes(term.toLowerCase()),
        )
      : all;
  }, [type, term]);
  const readSavedSet = useCallback(
    async (signal) => {
      const existing = peekSavedSet();
      if (existing) return existing;
      if (type !== "__BOOKMARKS__") return null;
      const all = await fetchBookmarkedItems({ signal });
      if (
        !mounted.current ||
        signal?.aborted ||
        activeScope.current !== scope ||
        currentToken() !== token
      )
        return null;
      bookmarkCache.current = { items: all, expires: Date.now() + TTL };
      return peekSavedSet();
    },
    [peekSavedSet, type, scope, token],
  );
  const data = record?.scope === scope ? record.data : null;
  const error = failure?.scope === scope ? failure : null;
  return {
    data,
    error,
    scope,
    loading: !!monthKey && ((!data && !error) || work?.scope === scope),
    loadPage,
    cancel,
    invalidateBookmarks,
    peekSavedSet,
    readSavedSet,
  };
}
