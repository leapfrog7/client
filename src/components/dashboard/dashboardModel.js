import { loadState } from "../quiz/quizStorage";

const trialFeatures = ["topic-quizzes", "pyqs", "current-affairs"];
const legacyFeatures = [...trialFeatures, "pyq-exports", "mock-review"];

export function dashboardFeatures(access) {
  if (access.tier !== "paid" && access.tier !== "trial_active") return [];
  if (Array.isArray(access.features)) return access.features;
  return access.tier === "paid" ? legacyFeatures : trialFeatures;
}

export function memberStatus(access) {
  if (access.userType === "Admin") return access.role || "Admin";
  if (access.tier === "paid") {
    const active = (access.subscription?.grants || []).filter(grant => grant.status === "active");
    return active.at(-1)?.name || "Paid study access";
  }
  if (access.tier === "trial_active") return "24-hour trial";
  if (access.tier === "paid_expired") return "Paid study access ended";
  if (access.tier === "trial_expired") return "Trial ended";
  if (["resolving", "guest"].includes(access.tier)) return "Checking study access";
  if (access.tier === "unknown") return "Study access temporarily unavailable";
  return access.tier === "trial_not_started" ? "Trial account · Not activated" : "Registered account";
}

export const studyPapers = [
  { id: "paperI", label: "Paper I" },
  { id: "paperII", label: "Paper II" },
];

export function studySectionStatus(status, summary, section) {
  if (status !== "ready") return status;
  return summary?.unavailable?.includes(section) || (section === "topicStats" && !summary?.topicStats)
    ? "error"
    : status;
}

export function questionCoverage(topic) {
  const attempted = Math.max(0, Number(topic.attemptedQuestions) || 0);
  if (topic.questionCount == null && Object.hasOwn(topic, "reportedPercent")) {
    return { attempted, total: null, reportedPercent: topic.reportedPercent };
  }
  const total = Math.max(0, Number(topic.questionCount) || 0);
  return { attempted: Math.min(total, attempted), total };
}

export function paperSummary(topics) {
  return topics.reduce((summary, topic) => {
    const { attempted, total } = questionCoverage(topic);
    return {
      attempted: summary.attempted + attempted,
      total: summary.total + (total ?? 0),
    };
  }, { attempted: 0, total: 0 });
}

export function coveragePercent({ attempted, total }) {
  return total ? (100 * attempted) / total : null;
}

export function formatPercent(percent) {
  if (percent > 0 && percent < 0.1) return "<0.1%";
  return (Math.floor(percent * 10) / 10).toLocaleString("en-IN") + "%";
}

function savedTopicQuiz(userId, topic) {
  const quiz = userId && topic.topicId && loadState(userId, topic.topicId);
  if (quiz?.version !== 2 || (topic.dbTitle && quiz.topicName !== topic.dbTitle) ||
      !Array.isArray(quiz.quizData) || !quiz.quizData.length ||
      !quiz.quizData.every(question => question?._id && Array.isArray(question.options))) return null;
  return quiz;
}

function hasQuizActivity(quiz) {
  return quiz.pendingPayload || quiz.currentQuestionIndex > 0 ||
    Object.keys(quiz.answersById || {}).length || quiz.flagged?.length;
}

export function topicQuizAction(userId, topic) {
  const quiz = savedTopicQuiz(userId, topic);
  if (!quiz) return "Take quiz";
  if (quiz.completed || quiz.isSubmitted) return "Open quiz";
  return hasQuizActivity(quiz) ? "Resume quiz" : "Take quiz";
}

export function latestTopicQuiz(userId, topics) {
  let latest = null;
  let latestTime = -Infinity;
  for (const topic of topics) {
    if (questionCoverage(topic).total === 0) continue;
    const quiz = savedTopicQuiz(userId, topic);
    if (!quiz || quiz.completed || quiz.isSubmitted || !hasQuizActivity(quiz)) continue;
    const updated = Number.isFinite(quiz.updatedAt) ? quiz.updatedAt : Date.parse(quiz.startedAt) || 0;
    if (updated > latestTime) {
      latest = topic;
      latestTime = updated;
    }
  }
  return latest;
}
