import { useEffect, useState } from "react";
import PropTypes from "prop-types";

function PaperPlaceholders() {
  return (
    <div aria-hidden="true" className="mt-3 divide-y divide-slate-100 border-t border-slate-200 motion-safe:animate-pulse">
      {[1, 2, 3].map(row => (
        <div key={row} className="grid items-center gap-3 py-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex items-center justify-between gap-5 lg:justify-start">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>
          <div className="grid max-w-[16.375rem] grid-cols-2 gap-1.5 md:max-w-none md:grid-cols-5 md:gap-2 lg:w-[32rem] xl:w-[36rem]">
            {[1, 2, 3, 4, 5].map(slot => <div key={slot} className={"h-11 rounded-md bg-slate-100" + (slot > 2 ? " hidden md:block" : "")} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Loading({ label = "Loading…", variant = "page" }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, [label]);

  const page = variant === "page";
  return (
    <div className={page ? "flex min-h-56 items-center justify-center px-4 py-8 sm:min-h-72" : "min-w-0 py-2"}>
      <div role="status" aria-atomic="true" className="flex items-center gap-3 text-sm font-medium text-us27-brand">
        <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-[3px] border-us27-brand/15 border-r-us27-accent border-t-us27-brand motion-safe:animate-spin" />
        <div>
          {label}
          {slow && <p className="mt-1 text-xs font-normal text-us27-muted">Taking longer than usual. Check your connection if this continues.</p>}
        </div>
      </div>
      {variant === "papers" && <PaperPlaceholders />}
    </div>
  );
}
Loading.propTypes = { label: PropTypes.string, variant: PropTypes.oneOf(["page", "inline", "papers"]) };
