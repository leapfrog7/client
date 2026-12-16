import { useEffect, useMemo, useSyncExternalStore } from "react";
import ReadingSync from "../utils/readingSync";
export default function useReadingProgress(owner, token) {
  const store = useMemo(() => new ReadingSync(owner, token), [owner, token]);
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
  useEffect(() => store.start(), [store]);
  return {
    ...snapshot,
    toggle: store.toggle,
    markRead: (id, month) => store.toggle(id, month, true),
    remember: store.remember,
    syncNow: () => store.flush({ manual: true }),
  };
}
