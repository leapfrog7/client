export const EXAM_DURATION_SECONDS = 2 * 60 * 60;

export function formatTimeLeft(remaining) {
  const seconds = Math.max(0, Math.ceil(remaining));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(unit => String(unit).padStart(2, "0")).join(":");
}

export const formatRemainingTimeCompact = (remainingTime) => {
  if (remainingTime === null || remainingTime === undefined) return "N/A";

  const safe = Math.max(Number(remainingTime) || 0, 0);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);

  return `${hours}h ${minutes}m`;
};
