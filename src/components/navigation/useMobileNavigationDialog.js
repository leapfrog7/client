import { useEffect, useRef } from "react";
import { DESKTOP_NAV_QUERY } from "./navigationModel";
import { acquireNavigationScrollLock } from "./scrollLock";
export default function useMobileNavigationDialog({
  open,
  onClose,
  dialogRef,
  initialFocusRef,
  triggerRef,
  routeKey,
}) {
  const previousRoute = useRef(routeKey);
  useEffect(() => {
    if (previousRoute.current !== routeKey) {
      previousRoute.current = routeKey;
      if (open) onClose();
    }
  }, [routeKey, open, onClose]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const desktop = window.matchMedia(DESKTOP_NAV_QUERY);
    if (desktop.matches) {
      onClose();
      return;
    }
    const opener = triggerRef.current || document.activeElement;
    if (!dialog.open) dialog.showModal();
    const release = acquireNavigationScrollLock();
    initialFocusRef.current?.focus({ preventScroll: true });
    const resized = () => {
      if (desktop.matches) onClose();
    };
    const wrapTab = (event) => {
      if (event.key !== "Tab") return;
      const controls = [
        ...dialog.querySelectorAll(
          "a[href],button,input,select,textarea,[tabindex]",
        ),
      ].filter(
        (element) =>
          element.tabIndex >= 0 &&
          !element.matches(":disabled") &&
          element.getClientRects().length &&
          getComputedStyle(element).visibility !== "hidden",
      );
      const first = controls[0],
        last = controls[controls.length - 1];
      if (!first) return;
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    dialog.addEventListener("keydown", wrapTab);
    desktop.addEventListener("change", resized);
    return () => {
      desktop.removeEventListener("change", resized);
      dialog.removeEventListener("keydown", wrapTab);
      if (dialog.open) dialog.close();
      release();
      if (
        opener instanceof HTMLElement &&
        opener.isConnected &&
        opener.getClientRects().length
      ) {
        opener.focus({ preventScroll: true });
      } else {
        document
          .getElementById("primary-navigation")
          ?.querySelector("a,button")
          ?.focus({ preventScroll: true });
      }
    };
  }, [open, onClose, dialogRef, initialFocusRef, triggerRef]);
}
