export const REVISION_PAGE_SIZE = 20,
  REVISION_TTL = 5 * 60 * 1000;
const ID = /^[a-zA-Z0-9_.-]{1,200}$/,
  MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const validId = (id) =>
  typeof id === "string" && ID.test(id) && !id.startsWith("drafts.");
export const revisionScope = ({
  monthKey,
  type = "",
  search = "",
  query = search,
  priority,
}) => ({
  monthKey, type, query: query.trim().length >= 3 ? query.trim() : "",
  ...(priority === "HIGH" ? { priority } : {}),
});
export const revisionKey = (scope) =>
  JSON.stringify([
    scope.type === "__BOOKMARKS__" ? "*" : scope.monthKey,
    scope.type,
    scope.query,
    scope.priority || "",
  ]);
export const selectRevisionIds = (ids, marks, mode = "all") =>
  ids.filter(
    (id) => mode === "all" || (mode === "read") === (marks[id]?.read === true),
  );
export const revisionCounts = (ids, marks) => {
  const read = ids.filter((id) => marks[id]?.read === true).length;
  return { total: ids.length, read, unread: ids.length - read };
};
function failure(message, code = "REVISION_UNAVAILABLE") {
  return Object.assign(new Error(message), { code });
}
export default class RevisionClient {
  constructor(token, { catalogue, items, isCurrent, owner } = {}) {
    if (
      typeof catalogue !== "function" ||
      typeof items !== "function" ||
      typeof isCurrent !== "function"
    )
      throw new TypeError("Revision transport and session guard are required.");
    this.token = token;
    this.owner = owner;
    this.catalogueRequest = catalogue;
    this.itemsRequest = items;
    this.isCurrent = isCurrent;
    this.indices = new Map();
    this.bodies = new Map();
  }
  check(signal) {
    if (signal?.aborted || !this.isCurrent())
      throw new DOMException("Cancelled", "AbortError");
  }
  remember(items) {
    for (const item of items) {
      if (!validId(item?._id)) throw failure("Invalid article response.");
      this.bodies.delete(item._id);
      this.bodies.set(item._id, {
        item: {
          ...item,
          title:
            typeof item.title === "string" ? item.title : "Untitled article",
        },
        expires: Date.now() + REVISION_TTL,
      });
    }
    while (this.bodies.size > 240)
      this.bodies.delete(this.bodies.keys().next().value);
  }
  cachedItem(id) {
    const entry = this.bodies.get(id);
    if (!entry || entry.expires <= Date.now()) {
      this.bodies.delete(id);
      return null;
    }
    return entry.item;
  }
  async directory(scope, { signal, force = false, target = "" } = {}) {
    this.check(signal);
    const key = revisionKey(scope),
      cached = this.indices.get(key);
    if (!force && !target && cached?.expires > Date.now()) return cached;
    const result = await this.catalogueRequest(scope, {
      signal,
      token: this.token,
      target,
    });
    this.check(signal);
    if (
      result?.version !== 1 ||
      !Array.isArray(result.ids) ||
      result.ids.length > 20000 ||
      !result.ids.every(validId) ||
      new Set(result.ids).size !== result.ids.length ||
      !Array.isArray(result.items) ||
      result.items.length > REVISION_PAGE_SIZE ||
      result.items.some((item) => !result.ids.includes(item._id))
    )
      throw failure("Invalid article catalogue.");
    if (
      scope.type !== "__BOOKMARKS__" &&
      !MONTH.test(result.month?.monthKey || "")
    )
      throw failure(
        "This month is no longer available. Choose another month.",
        "MONTH_UNAVAILABLE",
      );
    if (
      result.target &&
      (!validId(result.target._id) ||
        !MONTH.test(result.target.month?.monthKey || ""))
    )
      throw failure("Invalid saved article response.");
    if (force || cached?.expires <= Date.now()) this.bodies.clear();
    this.remember(result.items);
    const metadata = { ...result };
    delete metadata.items;
    const index = {
      ...metadata,
      scope: { ...scope },
      key,
      expires: Date.now() + REVISION_TTL,
    };
    this.indices.delete(key);
    this.indices.set(key, index);
    while (this.indices.size > 4)
      this.indices.delete(this.indices.keys().next().value);
    return index;
  }
  async content(ids, signal, requireAll = true) {
    this.check(signal);
    const missing = ids.filter((id) => !this.cachedItem(id));
    if (missing.length) {
      if (missing.length > REVISION_PAGE_SIZE)
        throw failure("Choose at most twenty articles.");
      const result = await this.itemsRequest(missing, {
        signal,
        token: this.token,
      });
      this.check(signal);
      if (
        !Array.isArray(result?.items) ||
        result.items.some((item) => !missing.includes(item._id))
      )
        throw failure("Invalid article response.");
      this.remember(result.items);
    }
    if (requireAll && ids.some((id) => !this.cachedItem(id)))
      throw failure(
        "Some articles changed or are no longer available. Refresh the list to update it.",
        "CATALOG_CHANGED",
      );
    return ids
      .filter((id) => !!this.cachedItem(id))
      .map((id) => this.cachedItem(id));
  }
  async page(index, selection, page = 1, signal) {
    page = Math.min(
      Math.max(1, Number(page) || 1),
      Math.max(1, Math.ceil(selection.length / REVISION_PAGE_SIZE)),
    );
    const ids = selection.slice(
        (page - 1) * REVISION_PAGE_SIZE,
        page * REVISION_PAGE_SIZE,
      ),
      items = await this.content(ids, signal);
    return {
      items,
      pagination: {
        page,
        limit: REVISION_PAGE_SIZE,
        total: selection.length,
        hasMore: page * REVISION_PAGE_SIZE < selection.length,
      },
      catalog: index,
      selection,
      revision: true,
    };
  }
  async readerPage(page, selection, signal) {
    const start = (page - 1) * REVISION_PAGE_SIZE;
    const items = await this.content(selection.slice(start, start + REVISION_PAGE_SIZE), signal, false);
    return {
      items,
      pagination: {
        page,
        limit: REVISION_PAGE_SIZE,
        total: selection.length,
        hasMore: start + REVISION_PAGE_SIZE < selection.length,
      },
    };
  }
  invalidateSaved() {
    for (const [key, index] of this.indices)
      if (index.scope.type === "__BOOKMARKS__") this.indices.delete(key);
  }
  async resume(location, marks, { signal } = {}) {
    const scope = revisionScope({
        monthKey: location.monthKey,
        type: location.type,
        query: location.query,
        priority: location.priority,
      }),
      index = await this.directory(scope, {
        signal,
        force: true,
        target: location.articleId,
      });
    if (!index.target)
      throw Object.assign(
        failure("This article is no longer available.", "ARTICLE_UNAVAILABLE"),
        { response: { data: { code: "ARTICLE_UNAVAILABLE" } } },
      );
    const mode = ["read", "unread"].includes(location.readMode)
        ? location.readMode
        : "all",
      selection = selectRevisionIds(index.ids, marks, mode);
    const position = selection.indexOf(location.articleId);
    if (position < 0)
      return {
        status: "filter_changed",
        reason: index.ids.includes(location.articleId)
          ? "reading-status"
          : scope.priority === "HIGH" && index.target.priority !== "HIGH" &&
            (scope.type === "__BOOKMARKS__" || index.target.month.monthKey === scope.monthKey)
            ? "priority"
            : "scope",
        articleId: location.articleId,
        month: index.target.month,
        title: index.target.title,
      };
    const result = await this.page(
      index,
      selection,
      Math.floor(position / REVISION_PAGE_SIZE) + 1,
      signal,
    );
    return {
      ...result,
      status: "found",
      articleId: location.articleId,
      month: index.target.month,
      monthKey:
        scope.type === "__BOOKMARKS__"
          ? index.target.month.monthKey
          : scope.monthKey,
      type: scope.type,
      q: scope.query,
      ...(scope.priority ? { priority: scope.priority } : {}),
      readMode: mode,
    };
  }
}
