export const readingKey = (owner) => "undersigned:ca-reading:v1:" + owner;
export const emptyReading = () => ({
  version: 1,
  marks: {},
  last: null,
  updatedAt: 0,
  syncedAt: 0,
  attemptAt: 0,
  notBefore: 0,
});
const validId = (value) =>
  typeof value === "string" &&
  /^[a-zA-Z0-9_.-]{1,200}$/.test(value) &&
  !value.startsWith("drafts.");
const validMonth = (value) =>
  typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const validTime = (value) => Number.isSafeInteger(value) && value >= 0;
function stamp(value) {
  return {
    at: value.at,
    eventId:
      typeof value.eventId === "string" &&
      /^[a-zA-Z0-9_-]{1,100}$/.test(value.eventId)
        ? value.eventId
        : "legacy_" + value.at,
    synced: value.synced === true,
  };
}
export function normalizeReading(value) {
  const result = emptyReading();
  if (value?.version !== 1) return result;
  for (const key of ["updatedAt", "syncedAt", "attemptAt", "notBefore"])
    result[key] = validTime(value[key]) ? value[key] : 0;
  result.marks = Object.fromEntries(
    Object.entries(value.marks || {})
      .filter(
        ([id, mark]) =>
          validId(id) &&
          typeof mark?.read === "boolean" &&
          validTime(mark.at) &&
          (!mark.monthKey || validMonth(mark.monthKey)),
      )
      .map(([id, mark]) => [
        id,
        { read: mark.read, monthKey: mark.monthKey || null, ...stamp(mark) },
      ]),
  );
  const last = value.last;
  if (
    last &&
    validId(last.articleId) &&
    validMonth(last.monthKey) &&
    Number.isInteger(last.page) &&
    last.page >= 1 &&
    last.page <= 100000 &&
    ["", "PIB", "MISC", "__BOOKMARKS__"].includes(last.type) &&
    typeof last.query === "string" &&
    last.query.length <= 300 &&
    validTime(last.at)
  )
    result.last = {
      articleId: last.articleId,
      monthKey: last.monthKey,
      page: last.page,
      type: last.type,
      query: last.query,
      title: String(last.title || "Last opened article").slice(0, 240),
      ...(last.priority === "HIGH" ? { priority: last.priority } : {}),
      ...(["read", "unread"].includes(last.readMode)
        ? { readMode: last.readMode }
        : {}),
      ...stamp(last),
    };
  return result;
}
function pick(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (a.at === b.at && a.eventId === b.eventId)
    return { ...b, synced: a.synced || b.synced };
  return b.at > a.at || (b.at === a.at && b.eventId > a.eventId) ? b : a;
}
export function mergeReading(first, second) {
  const marks = { ...first.marks };
  for (const [id, mark] of Object.entries(second.marks))
    marks[id] = pick(marks[id], mark);
  return {
    version: 1,
    marks,
    last: pick(first.last, second.last),
    updatedAt: Math.max(first.updatedAt, second.updatedAt),
    syncedAt: Math.max(first.syncedAt || 0, second.syncedAt || 0),
    attemptAt: Math.max(first.attemptAt || 0, second.attemptAt || 0),
    notBefore: Math.max(first.notBefore || 0, second.notBefore || 0),
  };
}
export function fromAccount(progress) {
  const normalized = normalizeReading(progress);
  for (const mark of Object.values(normalized.marks)) mark.synced = true;
  if (normalized.last) normalized.last.synced = true;
  return normalized;
}
export function pendingReading(data) {
  return {
    marks: Object.entries(data.marks)
      .filter(([, mark]) => !mark.synced)
      .map(([articleId, mark]) => ({
        articleId,
        read: mark.read,
        monthKey: mark.monthKey,
        at: mark.at,
        eventId: mark.eventId,
      })),
    last:
      data.last && !data.last.synced
        ? Object.fromEntries(
            Object.entries(data.last).filter(([key]) => key !== "synced"),
          )
        : null,
  };
}
export function loadReading(owner) {
  try {
    return normalizeReading(
      JSON.parse(localStorage.getItem(readingKey(owner))),
    );
  } catch {
    return emptyReading();
  }
}
