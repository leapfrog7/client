import { useEffect, useState } from "react";
import axios from "axios";
import { currentToken, readSession } from "../../auth/session";
import { API_BASE_URL } from "../../util/serverConfig";

export default function useTopicAverages(userId, paperVisible) {
  const token = currentToken();
  const [requestedFor, setRequestedFor] = useState(null);
  const [request, setRequest] = useState(0);
  const [response, setResponse] = useState(null);
  const enabled = Boolean(userId && token && (paperVisible || requestedFor === token));
  const current = response?.token === token && response?.userId === userId &&
    response.request === request ? response : null;

  useEffect(() => {
    if (!enabled || current || readSession(token)?.userId !== userId) return;
    setRequestedFor(token);
    const controller = new AbortController();

    function complete(averages) {
      if (!controller.signal.aborted && currentToken() === token) {
        setResponse({ token, userId, request, averages });
      }
    }

    axios.get(API_BASE_URL + "/quiz/topicAverages/" + userId, {
      headers: { Authorization: "Bearer " + token },
      signal: controller.signal,
      timeout: 15000,
    }).then(({ data }) => complete(data && typeof data === "object" && !Array.isArray(data) ? data : null))
      .catch(() => complete(null));

    return () => controller.abort();
  }, [current, enabled, request, token, userId]);

  return {
    data: current?.averages,
    onRetry: () => setRequest(value => value + 1),
  };
}
