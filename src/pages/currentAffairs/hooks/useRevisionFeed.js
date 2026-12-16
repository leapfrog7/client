import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { currentToken } from "../../../auth/session";
import {
  fetchRevisionCatalogue,
  fetchRevisionItems,
} from "../api/currentAffairsApi";
import RevisionClient, {
  revisionScope,
  revisionKey,
  selectRevisionIds,
  revisionCounts,
} from "../utils/revisionClient";
export default function useRevisionFeed({
  enabled,
  owner,
  token,
  monthKey,
  type,
  search,
  priority = "",
  readMode = "all",
  marks,
  initialPage = 1,
  initialData,
  initialToken,
  loadKey = 0,
}) {
  const client = useMemo(
      () =>
        new RevisionClient(token, {
          owner,
          catalogue: fetchRevisionCatalogue,
          items: fetchRevisionItems,
          isCurrent: () => currentToken() === token,
        }),
      [token, owner],
    ),
    scopeData = revisionScope({ monthKey, type, search, priority }),
    term = scopeData.query,
    key = revisionKey(scopeData),
    scope = JSON.stringify([owner, token, key, readMode]);
  const [record, setRecord] = useState(null),
    [work, setWork] = useState(null),
    [error, setError] = useState(null),
    [overrides, setOverrides] = useState(null);
  const current = useRef(scope),
    liveMarks = useRef(marks),
    active = useRef(true),
    controller = useRef(null),
    sequence = useRef(0),
    recordRef = useRef(null);
  current.current = scope;
  liveMarks.current = marks;
  recordRef.current = record;
  const cancel = useCallback((render = true) => {
    sequence.current++;
    controller.current?.abort();
    if (render && active.current) setWork(null);
  }, []);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      cancel(false);
    };
  }, [cancel]);
  const loadPage = useCallback(
    async (page, { force = false } = {}) => {
      if (!enabled || !monthKey) return null;
      cancel(false);
      const seq = sequence.current,
        abort = new AbortController();
      controller.current = abort;
      const valid = () =>
        active.current &&
        current.current === scope &&
        seq === sequence.current &&
        currentToken() === token;
      setWork(scope);
      setError(null);
      try {
        const index = await client.directory(
          revisionScope({ monthKey, type, query: term, priority }),
          { signal: abort.signal, force },
        );
        const selection = selectRevisionIds(
            index.ids,
            liveMarks.current,
            readMode,
          ),
          data = await client.page(index, selection, page, abort.signal);
        if (!valid()) return null;
        setRecord({ scope, data });
        setOverrides(null);
        return data;
      } catch (problem) {
        if (valid() && !abort.signal.aborted)
          setError({
            scope,
            page,
            message:
              problem.response?.data?.message ||
              problem.message ||
              "Could not load articles. Retry the selection.",
            status: problem.response?.status,
            code: problem.response?.data?.code || problem.code,
          });
        return null;
      } finally {
        if (valid()) setWork(null);
      }
    },
    [enabled, monthKey, type, term, priority, scope, token, readMode, client, cancel],
  );
  useEffect(() => {
    if (!enabled || !monthKey) return;
    if (initialData?.revision && initialToken === token) {
      cancel(false);
      setRecord({ scope, data: initialData });
      setError(null);
      setWork(null);
      setOverrides(null);
      return;
    }
    const timer = setTimeout(
      () => loadPage(initialPage),
      term.length >= 3 ? 350 : 0,
    );
    return () => {
      clearTimeout(timer);
      cancel(false);
    };
  }, [
    enabled,
    monthKey,
    scope,
    initialPage,
    loadKey,
    initialData,
    initialToken,
    token,
    loadPage,
    cancel,
    term,
  ]);
  const data = record?.scope === scope ? record.data : null,
    index = data?.catalog;
  const ids = index
    ? index.ids.filter(
        (id) => overrides?.index !== index || overrides.changes[id] !== false,
      )
    : [];
  const eligible = selectRevisionIds(ids, marks, readMode),
    changed =
      !!data &&
      (eligible.length !== data.selection.length ||
        eligible.some((id, i) => id !== data.selection[i]));
  const invalidateBookmarks = useCallback(
    (change) => {
      client.invalidateSaved();
      const index = recordRef.current?.data?.catalog;
      if (index?.scope.type === "__BOOKMARKS__" && change?.sanityId)
        setOverrides((previous) => ({
          index,
          changes: {
            ...(previous?.index === index ? previous.changes : {}),
            [change.sanityId]: change.bookmarked,
          },
        }));
    },
    [client],
  );
  const peekSavedSet = useCallback(
    () =>
      recordRef.current?.scope === current.current
        ? recordRef.current.data.selection.map((_id) => ({ _id }))
        : null,
    [],
  );
  const readSavedSet = useCallback(async () => peekSavedSet(), [peekSavedSet]);
  const readReaderPage = useCallback(
    (page, selection, signal) => client.readerPage(page, selection, signal),
    [client],
  );
  const resume = useCallback(
    (location, options) => client.resume(location, liveMarks.current, options),
    [client],
  );
  return {
    revision: true,
    data,
    error: error?.scope === scope ? error : null,
    scope,
    loading:
      enabled &&
      !!monthKey &&
      ((!data && error?.scope !== scope) || work === scope),
    loadPage,
    cancel,
    invalidateBookmarks,
    peekSavedSet,
    readSavedSet,
    readReaderPage,
    resume,
    counts: index ? revisionCounts(ids, marks) : null,
    changed,
  };
}
