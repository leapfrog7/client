import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
const MARKER = "undersigned:ca-reader:v1";
// One same-URL router entry per open reader. Store no article, account or token data.
export default function useReaderHistory(open, onDismiss) {
  const location = useLocation(),
    navigate = useNavigate();
  const entry = useRef(null),
    pendingBack = useRef(null),
    dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  useEffect(() => {
    if (pendingBack.current === location.key) return;
    pendingBack.current = null;
    const state =
      location.state && typeof location.state === "object"
        ? location.state
        : {};
    const marker = state[MARKER];
    const target = {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
    };
    if (!open) {
      if (entry.current && marker === entry.current.id) {
        entry.current = null;
        pendingBack.current = location.key;
        navigate(-1);
      } else if (
        entry.current &&
        !entry.current.ready &&
        location.key === entry.current.baseKey
      ) {
        // A rapid Close may precede the queued reader entry. Consume it after it commits.
      } else {
        entry.current = null;
        if (marker) {
          const clean = { ...state };
          delete clean[MARKER];
          navigate(target, {
            replace: true,
            state: clean,
            preventScrollReset: true,
          });
        }
      }
      return;
    }
    if (!entry.current) {
      const id =
        globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random();
      entry.current = { id, baseKey: location.key, ready: false };
      navigate(target, {
        state: { ...state, [MARKER]: id },
        preventScrollReset: true,
      });
    } else if (marker === entry.current.id) entry.current.ready = true;
    else if (entry.current.ready || location.key !== entry.current.baseKey) {
      entry.current = null;
      dismiss.current();
    }
    // Unmount never navigates: real route changes and logout must remain authoritative.
  }, [open, location, navigate]);

  return function backToArticles() {
    const reader = entry.current;
    if (!reader?.ready || location.state?.[MARKER] !== reader.id) {
      dismiss.current();
      return;
    }
    if (pendingBack.current === location.key) return;
    pendingBack.current = location.key;
    navigate(-1);
  };
}
