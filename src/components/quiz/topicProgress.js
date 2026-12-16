import axios from "axios";
import { currentToken } from "../../auth/session";
import { API_BASE_URL } from "../../util/serverConfig";

let fallbackToken = null;

function numberFrom(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function coverageFrom(record, questionCount) {
  const attempted = numberFrom(record?.attemptedQuestions);
  const count = numberFrom(questionCount);
  if (!Number.isSafeInteger(attempted) || attempted < 0) throw new Error("Invalid topic progress");
  const total = Number.isSafeInteger(count) && count >= 0 ? count : null;
  const reported = numberFrom(record.progress);
  const percent = reported ?? (total === null ? null : total === 0 ? 0 : Math.round(attempted * 100 / total));

  return {
    attempted,
    total,
    percent: percent === null ? null : Math.min(100, Math.max(0, percent)),
  };
}

export async function loadTopicProgress(url, config, { token, topicId, topicName }) {
  if (fallbackToken !== token) {
    try {
      const { data } = await axios.get(url, config);
      return coverageFrom(data, data?.totalQuestions);
    } catch (error) {
      const status = error.response?.status;
      if (![404, 501].includes(status) || config.signal.aborted || currentToken() !== token) throw error;
      // The read-only account preview rejects unlisted routes before forwarding them.
      // Remember that response for this session to avoid a failed request on each refresh.
      if (status === 501) fallbackToken = token;
    }
  }

  const { data } = await axios.get(API_BASE_URL + "/quiz/getUserStats", config);
  const topics = [data?.paperI, data?.paperII].flatMap(paper => Array.isArray(paper) ? paper : []);
  const byName = topics.filter(topic => !topic?.topicId && topic?.dbTitle === topicName);
  const matched = topics.find(topic => topic?.topicId === topicId) ?? (byName.length === 1 ? byName[0] : null);
  return coverageFrom(matched, matched?.questionCount);
}
