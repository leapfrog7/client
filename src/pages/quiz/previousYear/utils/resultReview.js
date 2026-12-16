const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export function formatResultDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date) + " IST";
}

export const isAnswered = response =>
  response?.userAnswer != null && (typeof response.userAnswer !== "string" || response.userAnswer.trim() !== "");

export function formatResultTime(value) {
  const seconds = Math.floor(Math.max(0, Number(value ?? 0)));
  const hours = Math.floor(seconds / 3600);
  return `${hours}h ${Math.floor((seconds % 3600) / 60)}m ${seconds % 60}s`;
}
