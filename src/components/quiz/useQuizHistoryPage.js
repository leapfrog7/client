import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { currentToken } from "../../auth/session";
import { API_BASE_URL } from "../../util/serverConfig";
import { QUIZ_SUBMITTED_EVENT } from "./quizEvents";

export function quizHistoryPath(topicId) {
  return API_BASE_URL + "/auth/study-dashboard/topics/" + topicId + "/quiz-history";
}

export function quizAnalyticsPath(topicId, range) {
  return API_BASE_URL + "/auth/study-dashboard/topics/" + topicId + "/quiz-analytics?range=" + range;
}

const fetchPage = (url, config) => axios.get(url, config).then(({ data }) => data);

export default function useQuizHistoryPage(url, { enabled = true, userId, topicId, cacheSize = 1, loadPage = fetchPage } = {}) {
  const [request, setRequest] = useState(0);
  const [responses, setResponses] = useState([]);
  const token = currentToken();
  const retry = useCallback(() => setRequest(value => value + 1), []);
  const response = responses.find(item => item.url === url && item.request === request &&
    item.token === token && item.userId === userId);
  const ready = !!response;

  useEffect(() => {
    if (!enabled || !url || !token || ready) return;
    const controller = new AbortController();
    function complete(data) {
      if (!controller.signal.aborted && currentToken() === token) {
        setResponses(previous => [
          { url, request, token, userId, data },
          ...previous.filter(item => item.url !== url && item.token === token && item.userId === userId && item.request === request),
        ].slice(0, cacheSize));
      }
    }
    loadPage(url, {
      headers: { Authorization: "Bearer " + token },
      signal: controller.signal,
      timeout: 15000,
    }, { token, topicId }).then(complete).catch(() => complete(null));
    return () => controller.abort();
  }, [enabled, ready, url, request, token, userId, topicId, cacheSize, loadPage]);

  useEffect(() => {
    if (!userId || !topicId) return;
    function refresh({ detail }) {
      if (detail?.userId === userId && detail.topicId === topicId) retry();
    }
    window.addEventListener(QUIZ_SUBMITTED_EVENT, refresh);
    return () => window.removeEventListener(QUIZ_SUBMITTED_EVENT, refresh);
  }, [userId, topicId, retry]);

  return {
    data: ready ? response.data : undefined,
    loading: !ready,
    error: ready && !response.data,
    retry,
  };
}
