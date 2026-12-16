import { currentToken, readSession } from "../../../auth/session";
import {
  fetchReadingProgress,
  saveReadingProgress,
} from "../api/currentAffairsApi";
import {
  readingKey,
  loadReading,
  mergeReading,
  fromAccount,
  pendingReading,
} from "./readingProgress";
export const SYNC_INTERVAL = 60000,
  MANUAL_COOLDOWN = 15000,
  MAX_SYNC_BATCH = 500;
const changed = (data) => {
  const pending = pendingReading(data);
  return pending.marks.length > 0 || !!pending.last;
};
// The outbox is represented by unsynced per-article events in the same local record.
// Matching acknowledgements can never erase a newer read/unread action.
export default class ReadingSync {
  constructor(owner, token) {
    this.owner = owner;
    this.token = token;
    this.data = loadReading(owner);
    if (changed(this.data) && !this.data.notBefore)
      this.data.notBefore = Date.now() + SYNC_INTERVAL;
    this.persistent = true;
    this.error = "";
    this.active = false;
    this.hydrated = false;
    this.initialReady = false;
    this.loading = false;
    this.sending = false;
    this.offset = 0;
    this.listeners = new Set();
    this.retryAt = 0;
    this.nextReadAt = 0;
    this.blocked = false;
    this.publish();
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  valid = () =>
    currentToken() === this.token &&
    readSession(this.token)?.userId === this.owner;
  publish = () => {
    this.snapshot = {
      data: this.data,
      initialReady: this.initialReady,
      persistent: this.persistent,
      pending: changed(this.data),
      phase: !navigator.onLine
        ? "offline"
        : this.loading || this.sending
          ? "syncing"
          : this.error
            ? "error"
            : changed(this.data)
              ? "pending"
              : this.hydrated
                ? "synced"
                : "local",
      error: this.error,
      canSync:
        !this.loading &&
        !this.sending &&
        navigator.onLine &&
        Date.now() >=
          (this.hydrated
            ? (this.data.attemptAt || 0) + MANUAL_COOLDOWN
            : this.nextReadAt),
    };
    for (const listener of this.listeners) listener();
    clearTimeout(this.cooldownTimer);
    const next = this.hydrated
      ? this.data.attemptAt + MANUAL_COOLDOWN
      : this.nextReadAt;
    if (this.active && Date.now() < next)
      this.cooldownTimer = setTimeout(
        () => this.publish(),
        next - Date.now() + 10,
      );
  };
  persist = () => {
    this.data = mergeReading(loadReading(this.owner), this.data);
    try {
      localStorage.setItem(readingKey(this.owner), JSON.stringify(this.data));
      this.persistent = true;
    } catch {
      this.persistent = false;
    }
    this.publish();
  };
  schedule = () => {
    clearTimeout(this.timer);
    if (
      !this.active ||
      !this.valid() ||
      !navigator.onLine ||
      this.sending ||
      this.loading ||
      this.blocked ||
      !changed(this.data)
    )
      return;
    const due = Math.max(
      this.data.notBefore || Date.now() + SYNC_INTERVAL,
      this.retryAt,
    );
    this.timer = setTimeout(
      () => {
        this.timer = null;
        this.flush();
      },
      Math.max(0, due - Date.now()),
    );
  };
  mutate = (update) => {
    if (!this.valid()) return;
    this.data = mergeReading(loadReading(this.owner), this.data);
    const hadPending = changed(this.data),
      at = Math.max(Date.now() + this.offset, this.data.updatedAt + 1);
    const eventId =
      globalThis.crypto?.randomUUID?.() ||
      Date.now().toString(36) + "_" + Math.random().toString(36).slice(2);
    this.data = {
      ...update(this.data, { at, eventId, synced: false }),
      updatedAt: at,
    };
    if (!hadPending)
      this.data.notBefore = Math.max(
        this.data.notBefore,
        Date.now() + SYNC_INTERVAL,
      );
    this.persist();
    this.schedule();
  };
  toggle = (articleId, monthKey, desiredRead) =>
    this.mutate((current, stamp) => ({
      ...current,
      marks: {
        ...current.marks,
        [articleId]: {
          read:
            typeof desiredRead === "boolean"
              ? desiredRead
              : !current.marks[articleId]?.read,
          monthKey: monthKey || null,
          ...stamp,
        },
      },
    }));
  remember = (location) =>
    this.mutate((current, stamp) => ({
      ...current,
      last: { ...location, ...stamp },
    }));
  accept = (payload) => {
    if (
      !payload?.progress ||
      payload.progress.version !== 1 ||
      !Number.isFinite(payload.serverTime)
    )
      throw new Error("Invalid account progress response");
    this.offset = Math.round(payload.serverTime - Date.now());
    this.data = mergeReading(
      mergeReading(loadReading(this.owner), this.data),
      fromAccount(payload.progress),
    );
    this.data.syncedAt = Date.now();
    this.error = "";
    this.retryAt = 0;
    this.blocked = false;
    this.persist();
  };
  load = async () => {
    if (
      this.loading ||
      !this.valid() ||
      !navigator.onLine ||
      Date.now() < this.nextReadAt
    )
      return false;
    this.nextReadAt = Date.now() + MANUAL_COOLDOWN;
    this.loading = true;
    this.publish();
    this.abort = new AbortController();
    try {
      const response = await fetchReadingProgress({
        token: this.token,
        signal: this.abort.signal,
        reuseRecent: !this.initialReady,
      });
      if (!this.valid() || !this.active) return false;
      this.accept(response);
      this.hydrated = true;
      return true;
    } catch (error) {
      if (this.valid() && !this.abort.signal.aborted) {
        this.blocked = [400, 401, 402, 403, 404, 413].includes(
          error.response?.status,
        );
        this.error =
          error.response?.status === 404
            ? "Account sync is not available yet. Your progress stays on this device."
            : "Account sync could not finish. Your pending progress stays on this device.";
        this.retryAt = Date.now() + SYNC_INTERVAL;
        this.publish();
      }
      return false;
    } finally {
      this.loading = false;
      this.initialReady = true;
      this.publish();
      this.schedule();
    }
  };
  flush = async ({ manual = false, leaving = false } = {}) => {
    if (this.sending || this.loading || !this.valid() || !navigator.onLine)
      return false;
    if (manual) this.blocked = false;
    else if (this.blocked) return false;
    if (!this.hydrated) {
      if (leaving) return false;
      const loaded = await this.load();
      if (!loaded) return false;
    }
    this.data = mergeReading(loadReading(this.owner), this.data);
    if (!changed(this.data)) {
      this.publish();
      return true;
    }
    const due = Math.max(
      this.data.attemptAt + MANUAL_COOLDOWN,
      manual || leaving ? 0 : Math.max(this.data.notBefore, this.retryAt),
    );
    if (Date.now() < due) {
      this.schedule();
      return false;
    }
    if (this.locking) return false;
    this.locking = true;
    const run = async () => {
      this.data = mergeReading(loadReading(this.owner), this.data);
      if (
        !this.valid() ||
        !changed(this.data) ||
        Date.now() < this.data.attemptAt + MANUAL_COOLDOWN
      )
        return false;
      const pending = pendingReading(this.data),
        batch = {
          marks: pending.marks.slice(0, MAX_SYNC_BATCH),
          last: pending.last,
        };
      // Browsers cap keepalive payloads. Leave the remainder in the durable outbox.
      if (leaving)
        while (
          batch.marks.length &&
          new TextEncoder().encode(JSON.stringify(batch)).length > 48000
        )
          batch.marks.pop();
      this.sending = true;
      this.data.attemptAt = Date.now();
      this.data.notBefore = Date.now() + SYNC_INTERVAL;
      this.persist();
      try {
        const response = await saveReadingProgress(batch, {
          token: this.token,
          keepalive: leaving,
        });
        if (!this.valid()) return false;
        this.accept(response);
        return true;
      } catch (error) {
        if (this.valid()) {
          this.blocked = [400, 401, 402, 403, 404, 413].includes(
            error.response?.status,
          );
          this.error =
            error.response?.data?.message ||
            "Account sync could not finish. Your pending progress stays on this device.";
          this.retryAt = Date.now() + SYNC_INTERVAL;
          this.persist();
        }
        return false;
      } finally {
        this.sending = false;
        this.publish();
        this.schedule();
      }
    };
    try {
      if (navigator.locks?.request)
        return await navigator.locks.request(
          "undersigned-ca-reading-" + this.owner,
          { ifAvailable: true },
          async (lock) => {
            if (lock) return run();
            this.retryAt = Date.now() + 5000;
            return false;
          },
        );
      // The persisted attempt time and idempotent server merge also protect older browsers.
      return await run();
    } finally {
      this.locking = false;
      this.publish();
      this.schedule();
    }
  };
  start = () => {
    this.active = true;
    this.onStorage = (event) => {
      if (event.key !== readingKey(this.owner) || !this.valid()) return;
      this.data = mergeReading(this.data, loadReading(this.owner));
      this.publish();
      this.schedule();
    };
    this.onOnline = () => {
      this.error = "";
      this.publish();
      if (!this.hydrated) this.load();
      else this.schedule();
    };
    this.onOffline = () => {
      clearTimeout(this.timer);
      this.publish();
    };
    this.onHidden = () => {
      if (document.visibilityState === "hidden") this.flush({ leaving: true });
      else this.schedule();
    };
    this.onLeave = () => {
      this.flush({ leaving: true });
    };
    window.addEventListener("storage", this.onStorage);
    window.addEventListener("online", this.onOnline);
    window.addEventListener("offline", this.onOffline);
    window.addEventListener("pagehide", this.onLeave);
    document.addEventListener("visibilitychange", this.onHidden);
    if (!navigator.onLine) {
      this.initialReady = true;
      this.publish();
    } else this.load();
    return this.destroy;
  };
  destroy = () => {
    this.active = false;
    clearTimeout(this.timer);
    clearTimeout(this.cooldownTimer);
    this.abort?.abort();
    window.removeEventListener("storage", this.onStorage);
    window.removeEventListener("online", this.onOnline);
    window.removeEventListener("offline", this.onOffline);
    window.removeEventListener("pagehide", this.onLeave);
    document.removeEventListener("visibilitychange", this.onHidden);
    this.flush({ leaving: true });
  };
}
