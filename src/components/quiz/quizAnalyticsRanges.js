export const quizAnalyticsRanges = [
  { id: "5", label: "Last 5 quizzes", recent: 5 },
  { id: "10", label: "Last 10 quizzes", recent: 10 },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
  { id: "all", label: "All time" },
];

const zone = "Asia/Kolkata";
const dayFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: zone });
const shortDayFormat = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric", timeZone: zone });
const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: zone });
export const quizScoreNumber = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
export const quizScoreDay = dayFormat;
export const quizScoreTime = new Intl.DateTimeFormat("en-IN", { timeStyle: "short", timeZone: zone });

export function quizAccuracy({ correct, questions }) {
  return questions > 0 ? 100 * correct / questions : null;
}

export function calendarQuizRange({ from, until }, format = "date") {
  const start = new Date(from + "T00:00:00+05:30");
  const end = new Date(Date.parse(until + "T00:00:00+05:30") - 1);
  if (format === "month") return monthFormat.format(start);
  const formatter = format === "months" ? monthFormat : format === "week" ? shortDayFormat : dayFormat;
  return formatter.formatRange(start, end);
}

function totals(items) {
  return items.reduce((sum, item) => ({
    count: sum.count + 1,
    correct: sum.correct + item.correct,
    questions: sum.questions + item.totalQuestions,
  }), { count: 0, correct: 0, questions: 0 });
}

export function recentQuizAnalytics(items, limit) {
  const selected = items.slice(0, limit);
  const split = Math.floor(selected.length / 2);
  const recent = selected.slice(0, split);
  const earlier = selected.slice(-split);
  return {
    summary: {
      ...totals(selected),
      latest: selected[0] || null,
      best: selected.length ? Math.max(...selected.map(item => item.scorePercent)) : null,
    },
    trend: { unit: "quiz", points: [...selected].reverse() },
    comparison: split ? {
      current: { ...totals(recent), label: "Most recent" },
      previous: { ...totals(earlier), label: "Earlier quizzes" },
    } : null,
    bounds: null,
  };
}
