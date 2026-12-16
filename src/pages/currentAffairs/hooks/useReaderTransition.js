import { useCallback, useEffect, useRef } from "react";
import { flushSync } from "react-dom";

const motionPreference = "(prefers-reduced-motion: reduce)";
const snapshotStyles = [
  "[&::view-transition-group(*)]:animate-none",
  "[&::view-transition-old(*)]:animate-none",
  "[&::view-transition-new(*)]:animate-none",
  "[&::view-transition-old(*)]:mix-blend-normal",
  "[&::view-transition-new(*)]:mix-blend-normal",
  "[&::view-transition-group(current-affairs-reader)]:z-20",
];
const timing = { duration: 280, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" };
const atRest = { transform: "translateX(0)", opacity: 1 };
const fromRight = { transform: "translateX(100vw)", opacity: 1 };
const nearby = { transform: "translateX(2rem)", opacity: 0 };

export default function useReaderTransition(reader, isCurrent) {
  const active = useRef(null);
  const cancelTransition = useCallback(() => {
    const previous = active.current;
    active.current = null;
    previous?.cancel?.();
    document.documentElement.classList.remove(...snapshotStyles);
  }, []);

  useEffect(() => {
    const media = window.matchMedia(motionPreference);
    const reduceMotion = () => {
      if (media.matches) active.current?.reduce?.();
    };
    media.addEventListener("change", reduceMotion);
    return () => {
      media.removeEventListener("change", reduceMotion);
      cancelTransition();
    };
  }, [cancelTransition]);

  function switchView(direction, update, { capture = true } = {}) {
    if (!isCurrent() || active.current?.direction === direction) return;
    cancelTransition();
    if (window.matchMedia(motionPreference).matches || document.hidden) {
      update();
      return;
    }

    const root = document.documentElement;
    const opening = direction === "open";
    const action = { direction };
    active.current = action;
    const current = () => active.current === action && isCurrent();
    const complete = () => {
      if (active.current === action) cancelTransition();
    };
    const commit = () => {
      if (current()) flushSync(update);
    };

    if (capture && typeof document.startViewTransition === "function") {
      root.classList.add(...snapshotStyles);
      const transition = document.startViewTransition(commit);
      action.cancel = () => transition.skipTransition();
      action.reduce = action.cancel;
      transition.ready.then(() => {
        if (!current()) return;
        root.animate(opening ? [fromRight, atRest] : [atRest, fromRight], {
          ...timing,
          fill: "both",
          pseudoElement: opening
            ? "::view-transition-new(current-affairs-reader)"
            : "::view-transition-old(current-affairs-reader)",
        });
        if (opening) {
          root.animate([{ opacity: 0 }, { opacity: 1 }], {
            ...timing,
            fill: "both",
            pseudoElement: "::view-transition-new(root)",
          });
        }
      }).catch(() => {});
      const clearSnapshot = () => {
        if (active.current !== action) return;
        active.current = null;
        root.classList.remove(...snapshotStyles);
      };
      transition.finished.then(clearSnapshot, clearSnapshot);
      return;
    }

    // Keep the direction on browsers that can animate elements but lack captured views.
    if (typeof Element.prototype.animate !== "function") {
      update();
      complete();
    } else if (opening) {
      update();
      let animation;
      const frame = requestAnimationFrame(() => {
        if (!current() || !reader.current) return complete();
        animation = reader.current.animate([nearby, atRest], timing);
        animation.finished.then(complete, complete);
      });
      action.cancel = () => {
        cancelAnimationFrame(frame);
        animation?.cancel();
      };
      action.reduce = complete;
    } else {
      const animation = reader.current?.animate([atRest, nearby], { ...timing, fill: "forwards" });
      const finish = () => {
        commit();
        complete();
      };
      action.cancel = () => animation?.cancel();
      action.reduce = finish;
      if (animation) animation.finished.then(finish, complete);
      else finish();
    }
  }

  return { switchView, cancelTransition };
}
