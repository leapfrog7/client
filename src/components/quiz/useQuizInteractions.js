import { useEffect, useRef } from "react";

const SWIPE_THRESHOLD = 48;
const SWIPE_SLOPE = Math.tan(Math.PI / 6);
const SWIPE_COOLDOWN = 350;
const SHORTCUTS = ["ArrowRight", "ArrowLeft", "1", "2", "3", "4", "b", "f", "e", "c"];

export default function useQuizInteractions({
  workspaceRef, interactive, currentQuestion, currentQuestionIndex, quizLength,
  handleOptionClick, handleBookmark, toggleFlag, clearSelection, toggleExplanation, goNext, goPrev,
}) {
  const touch = useRef(null);
  const lastSwipe = useRef(0);

  function onTouchStart(event) {
    touch.current = null;
    if (!interactive || event.touches.length !== 1) return;
    const { clientX, clientY } = event.touches[0];
    touch.current = { x: clientX, y: clientY };
  }

  function onTouchEnd(event) {
    const start = touch.current;
    touch.current = null;
    const point = event.changedTouches[0];
    if (!interactive || !start || !point || Date.now() - lastSwipe.current < SWIPE_COOLDOWN) return;
    const dx = point.clientX - start.x;
    const dy = point.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dy) > Math.abs(dx) * SWIPE_SLOPE) return;
    if (dx < 0 && currentQuestionIndex < quizLength - 1) goNext();
    else if (dx > 0 && currentQuestionIndex > 0) goPrev();
    else return;
    lastSwipe.current = Date.now();
  }

  function onTouchMove(event) {
    if (event.touches.length !== 1) touch.current = null;
  }

  useEffect(() => {
    if (!interactive) return;

    function onKey(event) {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (!SHORTCUTS.includes(key) || event.defaultPrevented || event.isComposing ||
          event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target !== document.body && !workspaceRef.current?.contains(target)) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (target.closest?.('textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="dialog"]')) return;
      const radio = target.closest?.('input[type="radio"], [role="radio"]');
      if ((!radio && target.closest?.("input")) || (radio && key.startsWith("Arrow"))) return;

      if (key === "ArrowRight") goNext();
      else if (key === "ArrowLeft") goPrev();
      else if (key === "b") handleBookmark();
      else if (key === "f") toggleFlag();
      else if (key === "e") toggleExplanation();
      else if (key === "c") clearSelection();
      else {
        const option = currentQuestion?.options?.[Number(key) - 1];
        if (option === undefined) return;
        handleOptionClick(option);
      }
      event.preventDefault();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [workspaceRef, interactive, currentQuestion, handleOptionClick, handleBookmark, toggleFlag, toggleExplanation,
    clearSelection, goNext, goPrev]);

  return { onTouchStart, onTouchMove, onTouchEnd };
}
