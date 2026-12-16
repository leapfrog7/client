import { useEffect, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { ldceRequest } from "../subscription/ldceApi";

export default function useDashboardPyqScores(userId, selected) {
  const [requestedBy, setRequestedBy] = useState(null);
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const history = state?.pyqScoreHistory?.userId === userId ? state?.pyqScoreHistory : null;
  const page = history?.page ?? 1;
  const [retry, setRetry] = useState(0);
  const [resource, setResource] = useState(null);
  const enabled = !!(userId && (selected || requestedBy === userId));
  const previous = resource?.userId === userId ? resource : null;
  const current = previous?.page === page && previous.retry === retry ? previous : null;

  useEffect(() => {
    if (!enabled || current) return;
    setRequestedBy(userId);
    const controller = new AbortController();
    ldceRequest("get", "/auth/pyq-scores?page=" + page, undefined, controller.signal)
      .then(result => { if (!controller.signal.aborted) setResource({ userId, page, retry, result }); })
      .catch(error => {
        if (!controller.signal.aborted) setResource({ userId, page, retry, error: error.message });
      });
    return () => controller.abort();
  }, [enabled, current, userId, page, retry]);

  function rememberPage(nextPage, rowId = null) {
    navigate({ pathname, search, hash }, { replace: true, state: {
      ...state, pyqScoreHistory: { userId, page: nextPage, rowId },
    } });
  }

  function onReview(event, rowId) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    rememberPage(page, rowId);
  }

  return {
    page, returnedRowId: navigationType === "POP" ? history?.rowId : null,
    pages: current?.result?.pages ?? previous?.result?.pages,
    result: current?.result,
    error: current?.error,
    loading: !current,
    onPage: rememberPage, onReview,
    onRetry: () => setRetry(value => value + 1),
  };
}
