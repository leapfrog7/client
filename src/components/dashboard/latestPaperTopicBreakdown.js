import { getUserIdFromToken } from "../../util/decodeJWT";
import { pyq } from "../../pages/quiz/previousYear/pyqApi";

// Older backends already serve the owned result used by Review result.
export async function latestPaperTopicBreakdown(paper, signal) {
  const modern = Boolean(paper.latestAttemptId);
  const path = modern ? "/attempts/" + paper.latestAttemptId :
    "/latest-result/" + getUserIdFromToken() + "/" + paper._id;
  const saved = await pyq.get(path, { signal });
  const result = saved.result;
  const latest = Number.isFinite(result?.score) ? { score: result.score,
    submittedAt: (modern ? saved.submittedAt : result.submittedAt) ?? paper.latestResultSummary?.submittedAt } : paper.latestResultSummary;
  if (modern && saved.status !== "submitted") return { latest: paper.latestResultSummary, topics: [], latestOnly: true };

  const questions = (modern ? saved.questions : saved.paper?.questions) ?? [];
  const responses = new Map((result?.evaluatedResponses || []).filter(r => r?.questionId).map(r => [String(r.questionId), r]));
  const grouped = new Map();
  let skippedTopicQuestions = 0;
  for (const question of questions) {
    const name = typeof question?.topicCategory === "string" ? question.topicCategory.trim() : "";
    const response = responses.get(String(question?._id));
    const answered = response?.userAnswer != null && response.userAnswer !== "";
    if (!name || typeof response?.isCorrect !== "boolean" || (!answered && response.isCorrect)) { skippedTopicQuestions++; continue; }
    const topic = grouped.get(name) ?? { name, correct: 0, wrong: 0, unanswered: 0, previousCorrect: null };
    const outcome = answered ? (response.isCorrect ? "correct" : "wrong") : "unanswered";
    topic[outcome]++;
    grouped.set(name, topic);
  }
  const topics = [...grouped.values()];
  return { latest, topics, skippedTopicQuestions, latestOnly: true,
    topicSource: modern || saved.legacy === false || result?.questions?.length ? "snapshot" : "paper" };
}
