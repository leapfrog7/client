import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiArrowRight, FiFileText, FiSearch, FiX } from "react-icons/fi";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import PageFeedback from "../components/PageFeedback";
import { pageFrame } from "../components/layout/pageFrame";
import { action, focus } from "../components/navigation/ui";
import { SERVER_ORIGIN } from "../util/serverConfig.js";

const directoryPath = "/pages/public/resources";
const endpoint = SERVER_ORIGIN + "/api/v1/public/resources";
const control = action + " bg-us27-brand/5 text-us27-brand hover:bg-us27-brand/10 " + focus;

function documentType(rule) {
  return rule.type?.trim() || "Rule";
}

export default function PublicResources() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [request, setRequest] = useState({ status: "loading", resources: [] });
  const [attempt, setAttempt] = useState(0);
  const searchInput = useRef(null);
  const query = searchParams.get("q") || "";
  const type = searchParams.get("type") || "";
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const types = [...new Set(request.resources.map(documentType))].sort();
  const matches = request.resources.filter((rule) => {
    if (type && documentType(rule) !== type) return false;
    const text = [rule.title, rule.description, rule.authority, ...(rule.tags ?? [])]
      .join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });

  useEffect(() => {
    const controller = new AbortController();
    setRequest({ status: "loading", resources: [] });

    axios.get(endpoint, { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      const resources = data.filter((rule) => rule.description?.trim());
      setRequest({ status: "ready", resources });
    }).catch(() => {
      if (!controller.signal.aborted) setRequest({ status: "error", resources: [] });
    });

    return () => controller.abort();
  }, [attempt]);

  function updateFilters({ nextQuery = query, nextType = type }) {
    const next = new URLSearchParams(searchParams);
    if (nextQuery) next.set("q", nextQuery);
    else next.delete("q");
    if (nextType) next.set("type", nextType);
    else next.delete("type");
    setSearchParams(next, { replace: true });
  }

  function resetFilters(nextType) {
    updateFilters({ nextQuery: "", nextType });
    searchInput.current?.focus();
  }

  return (
    <section aria-labelledby="resource-directory-title" className={pageFrame + " py-5 text-us27-ink sm:py-8"}>
      <Helmet>
        {/* Primary */}
        <title>
          Government Rules & Acts (Free) — Searchable Directory for Govt. Work &
          LDCE | UnderSigned
        </title>
        <meta
          name="description"
          content="Free searchable directory of Government Rules, Acts, circulars and manuals for Central/State Government officers. Quickly search sections, view references, and use them for day-to-day office work and LDCE preparation."
        />
        <link
          rel="canonical"
          href="https://undersigned.in/pages/public/resources"
        />

        {/* Indexing */}
        <meta
          name="robots"
          content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1"
        />

        {/* Theme */}
        <meta name="theme-color" content="#1e40af" />

        {/* Open Graph (no images) */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="UnderSigned" />
        <meta
          property="og:title"
          content="Government Rules & Acts — Free Searchable Directory | UnderSigned"
        />
        <meta
          property="og:description"
          content="Search Government Rules, Acts, circulars and manuals with section-wise references—useful for daily government work and LDCE exam preparation. Free for everyone."
        />
        <meta
          property="og:url"
          content="https://undersigned.in/pages/public/resources"
        />

        {/* Twitter (no images) */}
        <meta name="twitter:card" content="summary" />
        <meta
          name="twitter:title"
          content="Government Rules & Acts — Free Searchable Directory | UnderSigned"
        />
        <meta
          name="twitter:description"
          content="Free searchable directory of Government Rules, Acts, circulars and manuals with section-wise references—useful for govt work and LDCE preparation."
        />

        {/* Structured Data */}
        <script type="application/ld+json">{`
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://undersigned.in/#website",
        "name": "UnderSigned",
        "url": "https://undersigned.in"
      },
      {
        "@type": "WebPage",
        "@id": "https://undersigned.in/pages/public/resources#webpage",
        "url": "https://undersigned.in/pages/public/resources",
        "name": "Government Rules & Acts Directory",
        "description": "Free searchable directory of Government Rules, Acts, circulars and manuals with section-wise references for government work and LDCE preparation.",
        "isPartOf": { "@id": "https://undersigned.in/#website" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://undersigned.in/pages/public/resources#breadcrumb",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://undersigned.in/" },
          { "@type": "ListItem", "position": 2, "name": "Resources", "item": "https://undersigned.in/pages/public/resources" }
        ]
      }
    ]
  }
  `}</script>
      </Helmet>

      <header className="max-w-prose">
        <h1 id="resource-directory-title" className="text-2xl font-bold tracking-tight text-us27-brand sm:text-4xl">
          Government rules &amp; references
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-us27-muted sm:text-base">
          Find rules, acts, manuals and orders for government work and LDCE preparation.
        </p>
      </header>

      <div
        role="search"
        aria-label="Government rules and references"
        className="mt-5 grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(10rem,16rem)] sm:items-end"
      >
        <div className="min-w-0">
          <label htmlFor="resource-query" className="block text-sm font-semibold text-us27-brand">
            Search references
          </label>
          <div className="mt-1.5 flex min-w-0 items-center rounded-lg border border-us27-line bg-white px-1">
            <FiSearch aria-hidden="true" className="mx-2 h-4 w-4 shrink-0 text-us27-muted" />
            <input
              ref={searchInput}
              id="resource-query"
              type="search"
              value={query}
              onChange={(event) => updateFilters({ nextQuery: event.target.value })}
              placeholder="Title, keyword or issuing body"
              className={"min-h-11 min-w-0 flex-1 rounded-md bg-transparent py-2 pr-2 text-base placeholder:text-us27-muted [&::-webkit-search-cancel-button]:hidden " + focus}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => resetFilters(type)}
                className={"grid h-11 w-11 shrink-0 place-items-center rounded-md text-us27-brand hover:bg-slate-100 " + focus}
              >
                <FiX aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        <div className="min-w-0">
          <label htmlFor="resource-type" className="block text-sm font-semibold text-us27-brand">
            Document type
          </label>
          <select
            id="resource-type"
            value={type}
            onChange={(event) => updateFilters({ nextType: event.target.value })}
            className={"mt-1.5 min-h-11 w-full rounded-lg border border-us27-line bg-white px-3 py-2 text-base " + focus}
          >
            <option value="">All types</option>
            {type && !types.includes(type) && <option value={type}>{type}</option>}
            {types.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5 border-t border-us27-line pt-3">
        {request.status === "loading" && (
          <p role="status" className="text-sm text-us27-muted">Loading references…</p>
        )}
        {request.status === "error" && (
          <div className="rounded-lg bg-slate-50 p-4">
            <p role="alert" className="text-sm font-semibold text-us27-brand">Couldn’t load references.</p>
            <button
              type="button"
              className={control + " mt-2"}
              onClick={() => {
                searchInput.current?.focus();
                setAttempt((value) => value + 1);
              }}
            >
              Retry loading references
            </button>
          </div>
        )}
        {request.status === "ready" && (
          matches.length ? (
            <>
              <p className="mb-1 text-sm tabular-nums text-us27-muted">
                {matches.length} {matches.length === 1 ? "reference" : "references"}
                {matches.length < request.resources.length && " of " + request.resources.length}
              </p>
              <ul className="grid min-w-0 gap-x-6 lg:grid-cols-2">
                {matches.map((rule) => (
                  <li key={rule.slug} className="min-w-0 border-b border-us27-line">
                    <Link
                      to={directoryPath + "/" + encodeURIComponent(rule.slug)}
                      state={{ resourceDirectorySearch: searchParams.toString() }}
                      aria-label={"Read " + rule.title}
                      className={"flex h-full min-w-0 items-start gap-3 rounded-md px-1 py-3 no-underline hover:bg-us27-brand/5 sm:px-3 sm:py-4 " + focus}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-us27-brand/5 text-us27-brand">
                        <FiFileText aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <h2 className="text-base font-semibold leading-snug text-us27-brand sm:text-lg">{rule.title}</h2>
                        <p className="mt-1 text-sm text-us27-muted">
                          {documentType(rule)}{rule.authority && " · " + rule.authority}
                        </p>
                        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-us27-muted">{rule.description}</p>
                      </div>
                      <FiArrowRight aria-hidden="true" className="mt-2 h-4 w-4 shrink-0 text-us27-brand" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-semibold text-us27-brand">
                {request.resources.length ? "No references match those filters." : "No references are available yet."}
              </p>
              {!!request.resources.length && (
                <button type="button" onClick={() => resetFilters("")} className={control + " mt-2"}>
                  Clear filters
                </button>
              )}
            </div>
          )
        )}
      </div>

      <PageFeedback pageSlug="/main_resource page" />
    </section>
  );
}
