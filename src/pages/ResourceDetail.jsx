import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { FiArrowLeft, FiBookOpen, FiList, FiSearch, FiX } from "react-icons/fi";
import axios from "axios";
import { pageFrame } from "../components/layout/pageFrame";
import { action, focus } from "../components/navigation/ui";
import { SERVER_ORIGIN } from "../util/serverConfig.js";
import { resourcePlainText, resourceSectionAnchor } from "../util/resourceText";
import SectionCard from "./SectionCard";
import SwipeView from "./SwipeView";

const itemsPerLoad = 10;
const secondary = action + " bg-us27-brand/5 text-us27-brand no-underline hover:bg-us27-brand/10 " + focus;

function searchableText(section) {
  const text = [section.ruleNumber, section.ruleTitle, section.chapterTitle];
  for (const { type, value } of section.contentBlocks ?? []) {
    if (type === "table" && Array.isArray(value)) {
      for (const cell of value.flat()) {
        if (typeof cell === "string") text.push(resourcePlainText(cell));
      }
    }
    if ((type === "text" || type === "note") && typeof value === "string") {
      text.push(resourcePlainText(value));
    }
  }
  return text.filter(Boolean).map((part) => part.toLowerCase());
}

function decodeAnchor(hash) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return hash.slice(1);
  }
}

export default function ResourceDetail() {
  const { slug } = useParams();
  const { hash, state } = useLocation();
  const [request, setRequest] = useState({ status: "loading", slug });
  const [attempt, setAttempt] = useState(0);
  const currentRequest = request.slug === slug ? request : null;
  const rule = currentRequest?.rule;
  const loading = !currentRequest || currentRequest.status === "loading";
  const [expanded, setExpanded] = useState({});
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(itemsPerLoad);
  const [pendingAnchor, setPendingAnchor] = useState(null);
  const [nightMode, setNightMode] = useState(false);
  const [swipeView, setSwipeView] = useState(false);
  const [linkStatus, setLinkStatus] = useState("");
  const searchInput = useRef(null);
  const loadMoreRef = useRef(null);
  const backLinkRef = useRef(null);
  const trimmedQuery = query.trim();
  const term = trimmedQuery.length >= 3 ? trimmedQuery : "";
  const directory = {
    pathname: "/pages/public/resources",
    search: typeof state?.resourceDirectorySearch === "string" ? state.resourceDirectorySearch : "",
  };
  const backLink = (
    <Link ref={backLinkRef} to={directory} className={secondary}>
      <FiArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> Back to resources
    </Link>
  );

  useEffect(() => {
    const toggleNightMode = () => setNightMode((value) => !value);
    const exitSwipe = () => setSwipeView(false);
    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = (event) => { if (event.matches) exitSwipe(); };
    window.addEventListener("toggleNightMode", toggleNightMode);
    window.addEventListener("exitSwipe", exitSwipe);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("toggleNightMode", toggleNightMode);
      window.removeEventListener("exitSwipe", exitSwipe);
      desktop.removeEventListener("change", onResize);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setRequest({ status: "loading", slug });
    setExpanded({});
    setQuery("");
    setVisibleCount(itemsPerLoad);
    setPendingAnchor(null);
    setSwipeView(false);
    setLinkStatus("");

    axios.get(SERVER_ORIGIN + "/api/v1/public/resources/" + encodeURIComponent(slug), {
      signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setRequest({ status: "ready", slug, rule: data });
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setRequest({ status: error.response?.status === 404 ? "not-found" : "error", slug });
      }
    });
    return () => controller.abort();
  }, [slug, attempt]);

  const sections = useMemo(() => (rule?.sections ?? []).map((section, index) => ({
    section,
    index,
    text: searchableText(section),
  })), [rule]);

  const matches = useMemo(() => {
    if (!term) return sections;
    const lowerTerm = term.toLowerCase();
    return sections.filter(({ text }) => text.some((part) => part.includes(lowerTerm)));
  }, [sections, term]);

  useEffect(() => {
    const anchor = decodeAnchor(hash);
    if (!anchor) return;
    const target = sections.find(({ section }) => resourceSectionAnchor(section.ruleNumber) === anchor);
    if (!target) return;
    setQuery("");
    setSwipeView(false);
    setVisibleCount((count) => Math.max(count, target.index + 1));
    setExpanded((current) => ({ ...current, [target.index]: true }));
    setPendingAnchor(anchor);
  }, [hash, sections]);

  useEffect(() => {
    if (!pendingAnchor) return;
    const target = document.getElementById(pendingAnchor);
    if (!target) return;
    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ block: "start", behavior: "instant" });
      target.querySelector("button")?.focus({ preventScroll: true });
      setPendingAnchor(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pendingAnchor, visibleCount, swipeView, term]);

  const canLoadMore = !swipeView && visibleCount < matches.length;
  useEffect(() => {
    if (!canLoadMore || !loadMoreRef.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setVisibleCount((count) => count + itemsPerLoad);
    });
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [canLoadMore, visibleCount, term]);

  function updateSearch(value) {
    setQuery(value);
    setVisibleCount(itemsPerLoad);
  }

  function clearSearch() {
    updateSearch("");
    searchInput.current?.focus();
  }

  async function shareSection(section) {
    const url = new URL(window.location.pathname, window.location.origin);
    url.hash = resourceSectionAnchor(section.ruleNumber);
    setLinkStatus("");
    if (navigator.share) {
      try {
        await navigator.share({ title: section.ruleTitle, url: url.href });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      setLinkStatus("Section link copied.");
    } catch {
      setLinkStatus("Couldn’t copy the section link.");
    }
  }

  if (!rule) {
    return (
      <div className={pageFrame + " space-y-3 py-5"}>
        {backLink}
        {loading ? (
          <p role="status" className="text-sm text-us27-muted">Loading reference…</p>
        ) : (
          <div>
            <p role="alert" className="text-sm font-semibold text-us27-brand">
              {currentRequest.status === "not-found" ? "Reference not found." : "Couldn’t load this reference."}
            </p>
            {currentRequest.status !== "not-found" && (
              <button type="button" className={secondary + " mt-2"} onClick={() => {
                backLinkRef.current?.focus();
                setAttempt((value) => value + 1);
              }}>
                Retry loading reference
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <article className={pageFrame + " py-5 text-us27-ink sm:py-8"}>
      <header className="max-w-5xl">
        {backLink}
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-us27-brand [overflow-wrap:anywhere] sm:text-4xl">{rule.title}</h1>
        {(rule.type || rule.authority) && (
          <p className="mt-2 text-sm font-semibold text-us27-brand [overflow-wrap:anywhere]">
            {[rule.type, rule.authority].filter(Boolean).join(" · ")}
          </p>
        )}
        {rule.description && (
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-us27-muted [overflow-wrap:anywhere] sm:text-base">
            {rule.description}
          </p>
        )}
        {rule.image && <img src={rule.image} alt={rule.title} className="mt-4 max-h-64 max-w-full rounded-lg object-contain" />}
      </header>

      <section aria-labelledby="reference-sections-title" className="mt-5 max-w-5xl border-t border-us27-line pt-4">
        <h2 id="reference-sections-title" className="text-lg font-semibold text-us27-brand">Sections</h2>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <div role="search" aria-label="Sections in this reference" className="min-w-0 flex-[1_1_16rem]">
            <label htmlFor="reference-search" className="block text-sm font-semibold text-us27-brand">Find a section</label>
            <div className="mt-1 flex min-w-0 items-center rounded-lg border border-us27-line bg-white px-1">
              <FiSearch aria-hidden="true" className="mx-2 h-4 w-4 shrink-0 text-us27-muted" />
              <input id="reference-search" ref={searchInput} type="search" value={query}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Section number, title or text"
                className={"min-h-11 min-w-0 flex-1 rounded-md bg-transparent py-2 pr-2 text-base placeholder:text-us27-muted [&::-webkit-search-cancel-button]:hidden " + focus}
              />
              {query && (
                <button type="button" onClick={clearSearch} aria-label="Clear section search"
                  className={"grid h-11 w-11 shrink-0 place-items-center rounded-md text-us27-brand hover:bg-slate-100 " + focus}>
                  <FiX aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          {!!matches.length && (
            <button type="button" onClick={() => setSwipeView((current) => !current)} className={secondary + " md:hidden"}>
              {swipeView ? <FiList aria-hidden="true" className="h-4 w-4 shrink-0" /> : <FiBookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />}
              {swipeView ? "Section list" : "Swipe view"}
            </button>
          )}
        </div>

        {trimmedQuery && !term && <p className="mt-2 text-sm text-us27-muted">Enter at least 3 characters to search.</p>}
        <p className="mt-3 text-sm tabular-nums text-us27-muted">
          {matches.length} {matches.length === 1 ? "section" : "sections"}{term && " of " + sections.length}
        </p>
        <p role="status" className={linkStatus ? "mt-2 text-sm text-us27-muted" : "sr-only"}>{linkStatus}</p>

        {matches.length === 0 ? (
          <div className="mt-3 rounded-lg bg-slate-50 p-4">
            <p>{sections.length ? "No sections match your search." : "No sections are available for this reference."}</p>
            {term && <button type="button" onClick={clearSearch} className={secondary + " mt-2"}>Clear search</button>}
          </div>
        ) : swipeView ? (
          <SwipeView sections={matches.map(({ section }) => section)} searchTerm={term} nightMode={nightMode} />
        ) : (
          <>
            <ul className="mt-2 divide-y divide-us27-line border-y border-us27-line">
              {matches.slice(0, visibleCount).map(({ section, index }) => (
                <SectionCard key={index} section={section} searchTerm={term} bodyId={"reference-section-body-" + index}
                  isExpanded={Boolean(expanded[index])}
                  onToggle={() => setExpanded((current) => ({ ...current, [index]: !current[index] }))}
                  onShare={() => shareSection(section)}
                />
              ))}
            </ul>
            {canLoadMore && (
              <div ref={loadMoreRef} className="pt-3">
                <button type="button" onClick={() => setVisibleCount((count) => count + itemsPerLoad)} className={secondary}>
                  Show more sections
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </article>
  );
}
