import { useEffect, useRef, useState } from "react";
import { ProductIcon } from "./ProductIcons";
import { focus } from "./ui";

const benefits = [
  { label: "Practise", icon: "book", tone: "bg-blue-50 text-blue-800", title: "Practise with purpose.", text: "Build understanding with exam-focused, topic-wise MCQs across Paper I and Paper II." },
  { label: "Track", icon: "progress", tone: "bg-emerald-50 text-emerald-800", title: "Turn feedback into progress.", text: "Review answers and explanations. Use your topic progress and scores to see where to focus next." },
  { label: "Revise", icon: "bookmark", tone: "bg-amber-50 text-amber-800", title: "Make your revision count.", text: "Bookmark questions, revisit what matters and bring previous-year practice into your preparation." },
];
const motionQuery = "(prefers-reduced-motion: reduce)";

export default function FeatureCarousel() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches);
  const [playing, setPlaying] = useState(() => !matchMedia(motionQuery).matches);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(() => document.visibilityState === "visible");
  const root = useRef(null), play = useRef(null);

  useEffect(() => {
    const media = matchMedia(motionQuery);
    const changed = () => { setReduced(media.matches); if (media.matches) setPlaying(false); };
    const visibility = () => setDocumentVisible(document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(root.current);
    media.addEventListener("change", changed);
    document.addEventListener("visibilitychange", visibility);
    return () => { observer.disconnect(); media.removeEventListener("change", changed); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  const running = playing && !reduced && !hovered && inView && documentVisible;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setIndex(previous => (previous + 1) % benefits.length), 6500);
    return () => clearInterval(timer);
  }, [running]);

  function choose(next) { setPlaying(false); setIndex(next); }
  return (
    <section ref={root} aria-label="Ways to prepare" aria-roledescription="carousel" data-hero-carousel data-running={running}
      className="mt-4 min-w-0 sm:mt-5"
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={event => { if (event.target !== play.current) setPlaying(false); }}>
      <div className="grid pb-2 pt-1 sm:pb-3" aria-live={playing ? "off" : "polite"} aria-atomic="true">
        {benefits.map((benefit, i) => (
          <div key={benefit.label} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${benefits.length}`} aria-hidden={index !== i}
            data-benefit={benefit.label} data-active={index === i}
            className={"min-w-0 [grid-area:1/1] motion-safe:transition-[opacity,transform] motion-safe:ease-out motion-reduce:transform-none motion-reduce:transition-none " +
              (index === i ? "translate-y-0 opacity-100 motion-safe:delay-200 motion-safe:duration-300" : "pointer-events-none translate-y-2 opacity-0 motion-safe:delay-0 motion-safe:duration-200")}>
            <div className="flex items-start gap-2 sm:gap-3">
              <span className={"inline-flex h-8 w-8 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-lg " + benefit.tone}><ProductIcon name={benefit.icon} /></span>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h2 className="text-base font-semibold leading-6 text-us27-brand sm:text-xl sm:leading-7">{benefit.title}</h2>
                <p className="mt-1 text-sm leading-5 sm:mt-1.5 text-us27-muted sm:text-base sm:leading-7">{benefit.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 py-1">
        <div role="group" aria-label="Choose a benefit" className="flex min-w-0 flex-wrap gap-0.5">
          {benefits.map((benefit, i) => <button key={benefit.label} type="button" aria-label={`Show ${benefit.label.toLowerCase()} benefit`} aria-pressed={index === i}
            onClick={() => choose(i)} className={"inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-[0.8125rem] font-semibold sm:text-sm " + focus + " " +
              (index === i ? "bg-us27-accent/30 text-us27-brand" : "text-us27-muted hover:bg-slate-100")}>
              <span aria-hidden="true" className={"h-1.5 w-1.5 shrink-0 rounded-full " + (index === i ? "bg-us27-brand" : "bg-slate-300")} />{benefit.label}
            </button>)}
        </div>
        <button ref={play} type="button" disabled={reduced} aria-label={playing ? "Pause benefit slideshow" : "Play benefit slideshow"} aria-pressed={playing}
          aria-describedby={reduced ? "hero-motion-note" : undefined} onClick={() => setPlaying(previous => !previous)}
          className={"inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-us27-brand hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400 " + focus}>
          <ProductIcon name={playing ? "pause" : "play"} />
        </button>
      </div>
      {reduced && <p id="hero-motion-note" className="pb-2 text-xs leading-5 text-us27-muted">Animation is off for reduced motion. Choose a benefit above.</p>}
    </section>
  );
}