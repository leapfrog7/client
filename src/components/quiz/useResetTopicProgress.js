import { useState } from "react";
import axios from "axios";
import { currentToken, readSession } from "../../auth/session";
import { API_BASE_URL } from "../../util/serverConfig";

export const resetProgressScope = "This clears all attempted-question progress for this topic. Its questions will appear again in unattempted practice. Your saved quiz history and scores are kept.";

export default function useResetTopicProgress(userId, status, onRefresh) {
  const [confirmation, setConfirmation] = useState(null);
  const [pendingTopicId, setPendingTopicId] = useState(null);
  const [notice, setNotice] = useState(null);

  function requestReset(topic) {
    if (pendingTopicId || status !== "ready" || !topic?.topicId || !userId) return;
    setConfirmation({ topic, userId });
  }

  function cancelReset() {
    setConfirmation(null);
  }

  async function confirmReset() {
    if (!confirmation || pendingTopicId) return;
    setConfirmation(null);
    const token = currentToken();
    if (status !== "ready" || confirmation.userId !== userId || readSession(token)?.userId !== userId) return;

    const { topic } = confirmation;

    const topicId = String(topic.topicId);
    setPendingTopicId(topicId);
    setNotice(null);
    try {
      await axios.delete(API_BASE_URL + "/quiz/resetProgress/" + userId + "/" + topicId,
        { headers: { Authorization: "Bearer " + token } });
      if (token !== currentToken()) return;
      const refreshed = await onRefresh();
      if (token !== currentToken()) return;
      setNotice({ topicId, text: refreshed ? "Progress reset for " + topic.title + "." : "Progress was reset. Try reloading the progress summary." });
    } catch (error) {
      if (token !== currentToken()) return;
      setNotice({ topicId, text: error.response?.status === 405
        ? "Open the live UnderSigned website to reset study progress."
        : "Couldn’t confirm the reset. Reload study progress before trying again." });
    } finally {
      setPendingTopicId(null);
    }
  }

  return {
    topicToReset: confirmation?.userId === userId ? confirmation?.topic : null,
    requestReset, cancelReset, confirmReset, pendingTopicId, notice, clearNotice: () => setNotice(null),
  };
}
