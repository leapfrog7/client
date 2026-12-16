import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { FiX } from "react-icons/fi";
import { acquireNavigationScrollLock } from "../navigation/scrollLock";
import { focus } from "../homepage/ui";

export default function ResponsiveDialog({ title, description, icon, initialFocusRef, wide = false, onClose, children }) {
  const ref = useRef(null);
  const closeButton = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    const release = acquireNavigationScrollLock();
    (initialFocusRef?.current ?? closeButton.current)?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      release();
      if (opener instanceof HTMLElement && opener.isConnected && opener.getClientRects().length) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [initialFocusRef]);

  function wrapTab(event) {
    if (event.key !== "Tab") return;
    const controls = [...event.currentTarget.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")]
      .filter(element => element.tabIndex >= 0 && !element.matches(":disabled") && element.getClientRects().length);
    const next = event.shiftKey ? controls.at(-1) : controls[0];
    const boundary = event.shiftKey ? controls[0] : controls.at(-1);
    if (next && (document.activeElement === boundary || !event.currentTarget.contains(document.activeElement))) {
      event.preventDefault();
      next.focus();
    }
  }

  return createPortal(
    <dialog ref={ref} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
      onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={wrapTab}
      className={"fixed inset-x-0 bottom-0 top-auto m-0 max-h-[calc(100dvh-1rem)] w-full max-w-none rounded-t-2xl bg-white p-0 font-us27 text-us27-ink shadow-xl backdrop:bg-slate-950/40 sm:inset-0 sm:m-auto sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl " +
        (wide ? "overflow-hidden open:flex open:flex-col sm:w-[min(calc(100%-2rem),42rem)]" :
          "overflow-y-auto overscroll-contain sm:w-[min(calc(100%-2rem),30rem)]")}>
      <header className={"flex items-center justify-between gap-3 border-b border-us27-line bg-white px-4 py-2 sm:px-5 " +
        (wide ? "shrink-0" : "sticky top-0 z-10")}>
        <div className="flex min-w-0 items-center gap-2.5">
          {icon && <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-us27-brand/5 text-us27-brand">{icon}</span>}
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <h2 id={titleId} className="font-semibold text-us27-brand sm:text-lg">{title}</h2>
            {description && <p id={descriptionId} className="text-sm text-us27-muted">{description}</p>}
          </div>
        </div>
        <button ref={closeButton} type="button" aria-label="Close dialog" onClick={onClose}
          className={"inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-us27-brand hover:bg-slate-100 " + focus}>
          <FiX aria-hidden="true" className="h-5 w-5" />
        </button>
      </header>
      <div className={"px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-5 " +
        (wide ? "min-h-0 overflow-y-auto overscroll-contain" : "")}>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

ResponsiveDialog.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  icon: PropTypes.node,
  initialFocusRef: PropTypes.object,
  wide: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};
