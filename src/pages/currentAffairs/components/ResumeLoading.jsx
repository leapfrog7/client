import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { CalendarDays } from "lucide-react";
import { HomeButton } from "../../../components/homepage/HomeControls";

export default function ResumeLoading({ checking, title, onBrowse }) {
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("section")?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <section
      aria-label="Opening saved reading"
      onKeyDown={(event) => {
        if (event.key === "Escape") onBrowse();
      }}
      className="my-4 flex min-h-[min(48dvh,20rem)] min-w-0 flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-6 text-center sm:px-8"
    >
      <span
        aria-hidden="true"
        className="mb-4 h-9 w-9 rounded-full border-4 border-us27-accent/50 border-t-us27-brand motion-safe:animate-spin"
      />
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="min-w-0 max-w-md"
      >
        <h2
          ref={heading}
          tabIndex={-1}
          className="text-lg font-semibold text-slate-900 outline-none"
        >
          {checking
            ? "Finding your reading place…"
            : "Opening your saved article…"}
        </h2>
        {title && (
          <p className="mt-2 line-clamp-2 break-words text-sm font-medium text-slate-800 [overflow-wrap:anywhere]">
            {title}
          </p>
        )}
        <p className="mt-2 text-sm text-slate-600">
          {checking
            ? "Checking your saved progress on this device and your account."
            : "Loading the article and its place in the list."}
        </p>
      </div>
      <HomeButton onClick={onBrowse} className="mt-4 !gap-2 [overflow-wrap:anywhere]">
        <CalendarDays size={16} className="shrink-0" aria-hidden="true" /> Browse latest instead
      </HomeButton>
      <p className="mt-2 text-xs text-slate-500">
        Your saved reading place will be kept.
      </p>
    </section>
  );
}
ResumeLoading.propTypes = {
  checking: PropTypes.bool.isRequired,
  title: PropTypes.string,
  onBrowse: PropTypes.func.isRequired,
};
