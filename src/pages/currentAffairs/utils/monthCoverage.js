import { REVISION_TTL, revisionCounts } from "./revisionClient";

const recentMonths = new Map();
let sessionToken;

export function rememberMonthCoverage(token, monthKey, ids, expires = Date.now() + REVISION_TTL) {
  if (token !== sessionToken) {
    recentMonths.clear();
    sessionToken = token;
  }
  recentMonths.delete(monthKey);
  recentMonths.set(monthKey, { ids, expires });
  if (recentMonths.size > 4) recentMonths.delete(recentMonths.keys().next().value);
}

export function monthCoverage(token, monthKey, marks) {
  if (token !== sessionToken) return null;
  const month = recentMonths.get(monthKey);
  return month?.expires > Date.now() ? revisionCounts(month.ids, marks) : null;
}
