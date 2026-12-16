import { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import PropTypes from "prop-types";
import { focus } from "./ui";

export default function StudyTabList({ items, active, onChange, idPrefix, label, overflowLabel, pairedArrows = false, compactOnMobile = false, variant = "default" }) {
  const dashboard = variant === "dashboard";
  const rail = useRef(null);
  const buttons = useRef({});
  const [edges, setEdges] = useState({ left: false, right: false });
  const overflowing = edges.left || edges.right;

  useEffect(() => {
    const element = rail.current;
    const measure = () => {
      // Measure the full row so the scroll button can disappear when all labels fit again.
      const needsScroll = element.scrollWidth - element.parentElement.clientWidth > 2;
      const left = needsScroll && element.scrollLeft > 2;
      const right = needsScroll && element.scrollWidth - element.clientWidth - element.scrollLeft > 2;
      setEdges(previous => previous.left === left && previous.right === right ? previous : { left, right });
    };
    const showSelected = () => {
      const selected = buttons.current[active];
      if (!selected) return;
      const railRect = element.getBoundingClientRect();
      const rect = selected.getBoundingClientRect();
      const delta = rect.left < railRect.left ? rect.left - railRect.left :
        rect.right > railRect.right ? rect.right - railRect.right : 0;
      if (delta) element.scrollBy({ left: delta, behavior: "instant" });
      measure();
    };
    const resize = new ResizeObserver(showSelected);
    resize.observe(element);
    for (const button of element.children) resize.observe(button);
    element.addEventListener("scroll", measure, { passive: true });
    showSelected();
    return () => {
      resize.disconnect();
      element.removeEventListener("scroll", measure);
    };
  }, [items, active]);

  function navigate(event, index) {
    const nextIndex = {
      ArrowLeft: (index + items.length - 1) % items.length,
      ArrowRight: (index + 1) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    const id = items[nextIndex].id;
    onChange(id);
    buttons.current[id]?.focus({ preventScroll: true });
  }

  function moveRail(event, direction) {
    const element = rail.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({
      left: direction * element.clientWidth * 0.8,
      behavior: reducedMotion ? "instant" : "smooth",
    });
    if (!pairedArrows && event.detail === 0) buttons.current[active]?.focus({ preventScroll: true });
  }

  function scrollButton(back) {
    const Icon = back ? FiChevronLeft : FiChevronRight;
    return (
      <button type="button" onClick={event => moveRail(event, back ? -1 : 1)}
        disabled={back ? !edges.left : !edges.right}
        aria-label={(back ? "Show earlier " : "Show more ") + overflowLabel}
        className={"inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center self-center rounded-md text-us27-brand enabled:hover:bg-slate-100 disabled:opacity-30 " + focus}>
        <Icon aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="flex min-w-0 items-stretch gap-[4px] border-b border-us27-line">
      {pairedArrows && overflowing && scrollButton(true)}
      <div ref={rail} role="tablist" aria-label={label}
        className={"flex min-w-0 flex-1 flex-nowrap gap-px overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2 " +
          (compactOnMobile ? "" : "snap-x snap-proximity")}>
        {items.map(({ id, label, Icon }, index) => {
          const selected = active === id;
          return (
            <button key={id} ref={element => { buttons.current[id] = element; }}
              id={idPrefix + "-tab-" + id} role="tab" type="button" tabIndex={selected ? 0 : -1}
              aria-selected={selected} aria-controls={idPrefix + "-panel-" + id}
              onClick={() => onChange(id)} onKeyDown={event => navigate(event, index)}
              className={"inline-flex shrink-0 items-center justify-center gap-1 rounded-t-md pb-2 pt-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-us27-brand " +
                (dashboard ? "min-h-11 max-w-full snap-start border-b-[3px] px-3 leading-tight sm:gap-2 lg:min-h-14 lg:min-w-[min(100%,8.5rem)] lg:flex-1 lg:px-4 lg:text-base " :
                  "min-h-12 whitespace-nowrap border-b-[3px] sm:flex-1 sm:gap-2 sm:px-4 sm:text-base " +
                  (compactOnMobile ? "flex-1 px-1.5 " : "snap-start px-2 ")) +
                (selected ? (dashboard ? "border-us27-accent" : "border-us27-brand") + " bg-us27-brand/5 text-us27-brand" :
                  "border-transparent text-us27-muted hover:bg-slate-50 hover:text-us27-brand")}>
              <Icon className={"h-[14px] w-[14px] shrink-0 sm:h-4 sm:w-4 " + (compactOnMobile ? "hidden min-[400px]:block" : "")} aria-hidden="true" />
              <span className={dashboard ? "min-w-0 [overflow-wrap:anywhere]" : undefined}>{label}</span>
            </button>
          );
        })}
      </div>
      {overflowing && scrollButton(!pairedArrows && !edges.right)}
    </div>
  );
}

StudyTabList.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired, label: PropTypes.string.isRequired, Icon: PropTypes.elementType.isRequired,
  })).isRequired,
  active: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  idPrefix: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  overflowLabel: PropTypes.string.isRequired,
  pairedArrows: PropTypes.bool,
  compactOnMobile: PropTypes.bool,
  variant: PropTypes.oneOf(["default", "dashboard"]),
};
