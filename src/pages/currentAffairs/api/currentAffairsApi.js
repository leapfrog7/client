import { SERVER_ORIGIN } from "../../../util/serverConfig.js";
import axios from "axios";
import { authFetch, currentToken } from "../../../auth/session";
const BASE_URL = SERVER_ORIGIN + "/api/v1";
const config = (signal, token = localStorage.getItem("jwtToken")) => ({
  headers: { Authorization: "Bearer " + token },
  signal,
  timeout: 15000,
});
export async function fetchMonths({ signal, features = false } = {}) {
  const { data } = await axios.get(
    BASE_URL + "/current_affairs/months",
    config(signal),
  );
  if (!Array.isArray(data.months)) throw new Error("Invalid month response");
  return features
    ? { months: data.months, revision: data.features?.revision === 1, priorityRevision: data.features?.priorityRevision === 1 }
    : data.months;
}
export async function fetchMonthItems({
  monthKey,
  page = 1,
  limit = 20,
  type = "",
  q = "",
  bookmarked = false,
  signal,
}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (type) params.set("type", type);
  if (q) params.set("q", q);
  if (bookmarked) params.set("bookmarked", "1");
  const { data } = await axios.get(
    BASE_URL +
      "/current_affairs/months/" +
      encodeURIComponent(monthKey) +
      "/items?" +
      params,
    config(signal),
  );
  if (!Array.isArray(data.items)) throw new Error("Invalid articles response");
  return data;
}
export async function fetchBookmarks({ signal } = {}) {
  const { data } = await axios.get(
    BASE_URL + "/current_affairs/bookmarks",
    config(signal),
  );
  if (!Array.isArray(data.bookmarks))
    throw new Error("Invalid bookmarks response");
  return data.bookmarks;
}
export async function fetchBookmarkedItems({ signal } = {}) {
  const { data } = await axios.get(
    BASE_URL + "/current_affairs/bookmarks/items",
    config(signal),
  );
  if (!Array.isArray(data.items))
    throw new Error("Invalid bookmarked articles response");
  return data.items;
}
export async function toggleBookmark({ sanityId, monthKey, type, saved }) {
  if (typeof saved === "boolean") {
    const { data } = await axios.put(
      BASE_URL + "/current_affairs/bookmarks/" + encodeURIComponent(sanityId),
      { saved, monthKey, type },
      config(),
    );
    return data;
  }
  const { data } = await axios.post(
    BASE_URL + "/current_affairs/bookmarks/toggle",
    { sanityId, monthKey, type },
    config(),
  );
  return data;
}

let recentProgress;
const RECENT_PROGRESS_MS = 15_000;

export async function fetchReadingProgress({ signal, token, reuseRecent = false } = {}) {
  const age = Date.now() - (recentProgress?.receivedAt ?? 0);
  if (reuseRecent && token && currentToken() === token && recentProgress?.token === token &&
      !signal?.aborted && age >= 0 && age < RECENT_PROGRESS_MS) {
    return { ...recentProgress.data, serverTime: recentProgress.data.serverTime + age };
  }
  const { data } = await axios.get(
    BASE_URL + "/current_affairs/reading-progress",
    config(signal, token),
  );
  if (token && currentToken() === token && !signal?.aborted && data?.progress?.version === 1 && Number.isFinite(data.serverTime)) {
    recentProgress = { token, data, receivedAt: Date.now() };
  }
  return data;
}
export async function saveReadingProgress(
  batch,
  { token, keepalive = false } = {},
) {
  if (!keepalive) {
    const { data } = await axios.post(
      BASE_URL + "/current_affairs/reading-progress",
      batch,
      config(undefined, token),
    );
    return data;
  }
  const abort = new AbortController(),
    timeout = setTimeout(() => abort.abort(), 15000);
  try {
    const response = await authFetch(
      BASE_URL + "/current_affairs/reading-progress",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(batch),
        keepalive: true,
        signal: abort.signal,
      },
    );
    const data = await response.json();
    if (!response.ok) {
      const error = new Error("Account sync failed");
      error.response = { status: response.status, data };
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}
export async function resumeReading(location, { signal, token } = {}) {
  const params = new URLSearchParams({
    articleId: location.articleId,
    monthKey: location.monthKey,
    type: location.type,
    q: location.query,
  });
  const { data } = await axios.get(
    BASE_URL + "/current_affairs/resume?" + params,
    config(signal, token),
  );
  if (
    data.status === "filter_changed" &&
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month?.monthKey || "")
  )
    throw new Error("Invalid resume fallback");
  if (
    data.status !== "filter_changed" &&
    (data.status !== "found" ||
      !Array.isArray(data.items) ||
      !data.items.some((item) => item._id === location.articleId) ||
      !data.pagination)
  )
    throw new Error("Invalid resume response");
  return data;
}

export async function fetchRevisionCatalogue(
  scope,
  { signal, token, target = "" } = {},
) {
  const params = new URLSearchParams({
    monthKey: scope.monthKey,
    type: scope.type,
    q: scope.query || "",
  });
  if (scope.priority) params.set("priority", scope.priority);
  if (target) params.set("target", target);
  const { data } = await axios.get(
    BASE_URL + "/current_affairs/revision/catalog?" + params,
    config(signal, token),
  );
  return data;
}
export async function fetchRevisionItems(ids, { signal, token } = {}) {
  const { data } = await axios.post(
    BASE_URL + "/current_affairs/revision/items",
    { ids },
    config(signal, token),
  );
  return data;
}
