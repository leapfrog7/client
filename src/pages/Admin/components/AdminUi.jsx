import {
  Component,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiAlertCircle, FiX } from "react-icons/fi";

export const ADMIN_ACTION =
  "min-h-9 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50";
export const ADMIN_INPUT =
  "min-h-10 min-w-0 max-w-full !text-base sm:!text-[13px] border-slate-200 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";
export const ADMIN_SELECT =
  "min-h-10 min-w-0 max-w-full !text-[13px] border-slate-200 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";

export const AdminFeedbackContext = createContext(null);
export const AdminBusyContext = createContext(false);
export const ADMIN_FIELD =
  "min-h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-base leading-5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 sm:text-[13px]";
export const ADMIN_BUTTON =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";
export const ADMIN_PRIMARY =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50";

export function AdminNotice({ notice, onDismiss, onRetry }) {
  if (!notice) return null;
  const error = notice.tone !== "success";
  return (
    <div
      role={error ? "alert" : "status"}
      className={
        "mb-3 flex flex-wrap items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-5 " +
        (error
          ? "border-amber-200 bg-amber-50 text-amber-900"
          : "border-emerald-200 bg-emerald-50 text-emerald-900")
      }
    >
      <FiAlertCircle aria-hidden="true" className="mt-1 shrink-0" />
      <p className="min-w-0 flex-1">{notice.message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-8 rounded-md border border-current px-2 font-semibold"
        >
          Retry
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-white/60"
        >
          <FiX aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
AdminNotice.propTypes = {
  notice: PropTypes.shape({
    tone: PropTypes.string,
    message: PropTypes.string,
  }),
  onDismiss: PropTypes.func,
  onRetry: PropTypes.func,
};

export function AdminDialog({
  open = true,
  title,
  description,
  onClose,
  children,
  footer,
  busy = false,
  protectChanges = false,
  wide = false,
}) {
  const notice = useContext(AdminFeedbackContext);
  const pending = useContext(AdminBusyContext) || busy;
  const ref = useRef(null),
    closeRef = useRef(null),
    titleId = useId(),
    descriptionId = useId();
  const [dirty, setDirty] = useState(false),
    [discard, setDiscard] = useState(false);
  function close() {
    if (pending) return;
    if (protectChanges && dirty) setDiscard(true);
    else onClose();
  }
  closeRef.current = close;
  useEffect(() => {
    if (!open) {
      setDirty(false);
      setDiscard(false);
    }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement,
      locked = document.body.classList.contains("!overflow-hidden");
    document.body.classList.add("!overflow-hidden");
    const panel = ref.current;
    panel?.querySelector("button")?.focus({ preventScroll: true });
    function keydown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [
          ...panel.querySelectorAll(
            'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
          ),
        ].filter((el) => el.getClientRects().length),
        first = items[0],
        last = items[items.length - 1];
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
    }
    document.addEventListener("keydown", keydown, true);
    return () => {
      document.removeEventListener("keydown", keydown, true);
      if (!locked) document.body.classList.remove("!overflow-hidden");
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    if (!open || !protectChanges || !dirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [open, protectChanges, dirty]);
  useEffect(() => {
    if (discard) ref.current?.querySelector("[data-keep-editing]")?.focus();
  }, [discard]);
  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 p-2 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description && !discard ? descriptionId : undefined}
        tabIndex={-1}
        aria-busy={pending}
        className={
          "flex max-h-[92dvh] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl [overflow-wrap:anywhere] [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-indigo-500 [&_:focus-visible]:outline-offset-2 " +
          (wide ? "max-w-5xl" : "max-w-2xl")
        }
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="!font-sans text-base font-semibold leading-5"
            >
              {discard ? "Discard unsaved changes?" : title}
            </h2>
            {description && !discard && (
              <p
                id={descriptionId}
                className="mt-1 text-xs leading-5 text-slate-500"
              >
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={close}
            disabled={pending}
            aria-label="Close dialog"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 disabled:opacity-40"
          >
            <FiX aria-hidden="true" size={18} />
          </button>
        </header>
        {discard ? (
          <div className="p-4">
            <p className="text-sm text-slate-600">
              Your changes have not been saved.
            </p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                data-keep-editing
                onClick={() => setDiscard(false)}
                className={ADMIN_BUTTON}
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 rounded-lg bg-rose-700 px-3 text-xs font-semibold text-white"
              >
                Discard changes
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              onChangeCapture={() => setDirty(true)}
              className="min-h-0 overflow-y-auto overscroll-contain px-4 py-3"
            >
              <AdminNotice notice={notice} />
              <fieldset disabled={pending} className="min-w-0">
                {children}
              </fieldset>
            </div>
            {footer && (
              <footer className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <fieldset
                  disabled={pending}
                  className="flex flex-wrap items-center justify-end gap-2"
                >
                  <button
                    type="button"
                    onClick={close}
                    disabled={pending}
                    className={ADMIN_BUTTON}
                  >
                    Cancel
                  </button>
                  {footer}
                </fieldset>
              </footer>
            )}
          </>
        )}
      </section>
    </div>,
    document.body,
  );
}
AdminDialog.propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node,
  footer: PropTypes.node,
  busy: PropTypes.bool,
  protectChanges: PropTypes.bool,
  wide: PropTypes.bool,
};

export class AdminErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-5"
        >
          <h1 className="text-base font-semibold text-amber-950">
            This workspace could not be displayed
          </h1>
          <p className="mt-2 text-sm text-amber-900">
            Reopen the workspace to continue. If you were saving, check the
            saved record before retrying.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => this.setState({ failed: false })}
              className={ADMIN_BUTTON}
            >
              Retry workspace
            </button>
            <Link to="/adminDashboard" className={ADMIN_BUTTON}>
              All admin modules
            </Link>
          </div>
        </div>
      );
    return this.props.children;
  }
}
AdminErrorBoundary.propTypes = { children: PropTypes.node };
