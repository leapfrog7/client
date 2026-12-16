import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { FiX } from "react-icons/fi";

export default function CghsDialog({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  stickyFooter = false,
  closeDisabled = false,
}) {
  const ref = useRef(null),
    titleId = useId(),
    descriptionId = useId(),
    closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement,
      hadScrollLock = document.body.classList.contains("!overflow-hidden");
    document.body.classList.add("!overflow-hidden");
    const panel = ref.current;
    panel?.querySelector("button")?.focus({ preventScroll: true });
    const keydown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current();
      }
      if (event.key !== "Tab") return;
      const focusable = [
        ...panel.querySelectorAll(
          'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
        ),
      ].filter((node) => node.getClientRects().length);
      const first = focusable[0],
        last = focusable[focusable.length - 1];
      if (!first) {
        event.preventDefault();
        panel.focus();
      } else if (
        event.shiftKey &&
        (document.activeElement === first ||
          !panel.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !panel.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", keydown, true);
    return () => {
      document.removeEventListener("keydown", keydown, true);
      if (!hadScrollLock) document.body.classList.remove("!overflow-hidden");
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  const footerNode = footer ? (
    <footer className="shrink-0 border-t border-slate-200 bg-slate-50/80 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
      {footer}
    </footer>
  ) : null;
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 p-2 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="cghs-dialog max-h-[92dvh] [overflow-wrap:anywhere] [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-indigo-500 [&_:focus-visible]:outline-offset-2 flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-2xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-3 py-3 sm:px-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-sans text-base font-semibold leading-5 sm:text-lg text-slate-950"
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="mt-0.5 text-xs leading-4 text-slate-500"
              >
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={closeDisabled}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-40"
          >
            <FiX size={20} />
          </button>
        </header>
        <div className="cghs-dialog-body min-h-0 overflow-y-auto overscroll-contain">
          <div className="px-3 py-2 sm:px-4">{children}</div>
          {!stickyFooter && footerNode}
        </div>
        {stickyFooter && footerNode}
      </section>
    </div>,
    document.body,
  );
}
CghsDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  title: PropTypes.node.isRequired,
  description: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node,
  footer: PropTypes.node,
  stickyFooter: PropTypes.bool,
  closeDisabled: PropTypes.bool,
};
