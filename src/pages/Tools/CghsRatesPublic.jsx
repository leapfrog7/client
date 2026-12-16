import { pageFrame } from "../../components/layout/pageFrame";
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Helmet } from "react-helmet-async";
import { FiInfo, FiClipboard } from "react-icons/fi";
import { SERVER_ORIGIN } from "../../util/serverConfig";
import PageFeedback from "../../components/PageFeedback";
import CghsCostEstimate from "./CghsCostEstimate";
import CghsGuidelinesModal from "./CghsGuidelinesModal";
import CghsRateChoice from "../../components/Tools/cghs/CghsRateChoice";
import CghsShareButton from "../../components/Tools/cghs/CghsShareButton";
import {
  CghsPageHeader,
  CghsSelect,
  CghsSearch,
  CghsPagination,
  CghsNotice,
  CghsLoading,
} from "../../components/Tools/cghs/CghsCommon";
import {
  WARDS,
  TIERS,
  FACILITIES,
  formatRate,
  hasRate,
  labelFor,
  scrollToResults,
  quantityOf,
  estimateQuantity,
  estimateLabel,
  MAX_ESTIMATE_QUANTITY,
} from "../../components/Tools/cghs/cghsUtils";
const API = SERVER_ORIGIN + "/api/v1/public-cghs-rates-v2",
  limit = 10;
export default function CghsRatesPublic() {
  const [q, setQ] = useState(""),
    [filters, setFilters] = useState({ query: "", page: 1 });
  const [tier, setTier] = useState("TIER_I"),
    [entitlement, setEntitlement] = useState("PRIVATE");
  const [result, setResult] = useState(null),
    [listLoading, setListLoading] = useState(true),
    [listError, setListError] = useState("");
  const [details, setDetails] = useState({}),
    [reload, setReload] = useState(0),
    [detailRetry, setDetailRetry] = useState(0);
  const [estimateItems, setEstimateItems] = useState([]),
    [guidelinesOpen, setGuidelinesOpen] = useState(false),
    [announcement, setAnnouncement] = useState("");
  const [estimateOpen, setEstimateOpen] = useState(false);
  const cache = useRef(new Map()),
    resultsRef = useRef(null);
  const wantedQuery = q.trim().length >= 2 ? q.trim() : "",
    pendingQuery = wantedQuery !== filters.query;
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setFilters((current) =>
          current.query === wantedQuery
            ? current
            : { query: wantedQuery, page: 1 },
        ),
      wantedQuery ? 350 : 0,
    );
    return () => clearTimeout(timer);
  }, [wantedQuery]);
  useEffect(() => {
    const controller = new AbortController();
    setListLoading(true);
    setListError("");
    axios
      .get(API + "/search", {
        params: { q: filters.query, page: filters.page, limit },
        signal: controller.signal,
        timeout: 12000,
      })
      .then((response) => {
        if (controller.signal.aborted) return;
        const data = response.data;
        if (!Array.isArray(data?.items) || !data.activeRateSet?._id)
          throw new Error("Invalid rate-list response");
        const total = Number.isFinite(data.total)
          ? data.total
          : Number.isFinite(data.count)
            ? data.count
            : data.items.length;
        const lastPage = Math.max(1, Math.ceil(total / limit));
        if (filters.page > lastPage) {
          setFilters((current) => ({ ...current, page: lastPage }));
          return;
        }
        setResult({
          items: data.items,
          total,
          activeRateSet: data.activeRateSet,
          page: filters.page,
          query: filters.query,
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.code !== "ERR_CANCELED")
          setListError(
            err.response?.status === 404
              ? "No rate list is available right now. Please try again later."
              : "The rate list could not be loaded. Check your connection and try again.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setListLoading(false);
      });
    return () => controller.abort();
  }, [filters, reload]);
  const items = useMemo(() => result?.items || [], [result]),
    activeRateSet = result?.activeRateSet,
    rateSetId = activeRateSet?._id;
  useEffect(() => {
    if (!rateSetId || !items.length) return;
    const controller = new AbortController();
    setDetails(
      Object.fromEntries(
        items.map((item) => [
          item.cghsCode,
          cache.current.has(rateSetId + ":" + item.cghsCode)
            ? {
                rateSetId,
                status: "ready",
                procedure: cache.current.get(rateSetId + ":" + item.cghsCode),
              }
            : { rateSetId, status: "loading" },
        ]),
      ),
    );
    for (const item of items) {
      const key = rateSetId + ":" + item.cghsCode;
      if (cache.current.has(key)) continue;
      axios
        .get(API + "/procedure/" + encodeURIComponent(item.cghsCode), {
          signal: controller.signal,
          timeout: 12000,
        })
        .then((response) => {
          if (controller.signal.aborted) return;
          const procedure = response.data;
          if (procedure?.cghsCode !== item.cghsCode)
            throw new Error("Invalid procedure response");
          if (String(procedure.rateSetId) !== String(rateSetId)) {
            setDetails((current) => ({
              ...current,
              [item.cghsCode]: { rateSetId, status: "error", changed: true },
            }));
            return;
          }
          cache.current.set(key, procedure);
          while (cache.current.size > 200)
            cache.current.delete(cache.current.keys().next().value);
          setDetails((current) => ({
            ...current,
            [item.cghsCode]: { rateSetId, status: "ready", procedure },
          }));
        })
        .catch((err) => {
          if (!controller.signal.aborted && err.code !== "ERR_CANCELED")
            setDetails((current) => ({
              ...current,
              [item.cghsCode]: { rateSetId, status: "error" },
            }));
        });
    }
    return () => controller.abort();
  }, [items, rateSetId, detailRetry]);
  const visibleWards = WARDS.filter(
      (ward) => entitlement === "ALL" || entitlement === ward.value,
    ),
    total = result?.total || 0,
    totalPages = Math.max(1, Math.ceil(total / limit));
  const busy =
    listLoading ||
    pendingQuery ||
    result?.page !== filters.page ||
    result?.query !== filters.query;
  const failedDetails = items.some(
      (item) =>
        details[item.cghsCode]?.rateSetId === rateSetId &&
        details[item.cghsCode]?.status === "error",
    ),
    changedRateSet = items.some(
      (item) =>
        details[item.cghsCode]?.rateSetId === rateSetId &&
        details[item.cghsCode]?.changed,
    );
  const effective = new Date(activeRateSet?.effectiveFrom),
    effectiveLabel =
      activeRateSet?.effectiveFrom && Number.isFinite(+effective)
        ? effective.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : null;
  function toggleRate(procedure, facility, ward, cell) {
    const id = [rateSetId, procedure.cghsCode, tier, facility, ward].join(":");
    const selected = estimateItems.some((item) => item.id === id);
    setEstimateItems((current) =>
      current.some((item) => item.id === id)
        ? current.filter((item) => item.id !== id)
        : [
            ...current,
            {
              id,
              cghsCode: procedure.cghsCode,
              name: procedure.name,
              speciality: procedure.speciality || "",
              tier,
              facility,
              ward,
              amount: cell.amount,
              raw: cell.raw || "",
              quantity: 1,
            },
          ],
    );
    setAnnouncement(
      procedure.name +
        (selected
          ? " removed from your estimate."
          : " added to your estimate. Quantity 1."),
    );
  }
  function changeQuantity(id, quantity) {
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_ESTIMATE_QUANTITY
    )
      return;
    setEstimateItems((current) =>
      current.map((item) => (item.id === id ? { ...item, quantity } : item)),
    );
  }
  return (
    <main
      className={
        pageFrame + " cghs-page [overflow-wrap:anywhere] [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-indigo-500 [&_:focus-visible]:outline-offset-2 rounded-2xl bg-slate-50/70 py-4 sm:py-6 lg:py-7 " +
        (estimateItems.length ? "pb-32 sm:pb-32" : "")
      }
    >
      <Helmet>
        {/* Primary */}
        <title>
          Latest CGHS Package Rates | Tier I, II & III | NABH & Non-NABH |
          UnderSigned
        </title>
        <meta
          name="description"
          content="Check the latest CGHS package rates for Tier I, II and III cities—Super Speciality, NABH and Non-NABH hospitals. View rates across General, Semi-Private and Private ward categories."
        />
        <link
          rel="canonical"
          href="https://undersigned.in/pages/public/cghs-rates"
        />

        {/* Indexing */}
        <meta
          name="robots"
          content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        />

        {/* Theme */}
        <meta name="theme-color" content="#1e40af" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="UnderSigned" />
        <meta
          property="og:title"
          content="Latest CGHS Package Rates | UnderSigned"
        />
        <meta
          property="og:description"
          content="Updated CGHS rates for Tier I/II/III cities—Super Speciality, NABH & Non-NABH, with General/Semi-Private/Private categories."
        />
        <meta
          property="og:url"
          content="https://undersigned.in/pages/public/cghs-rates"
        />
        {/* Replace with a real absolute URL image (1200×630 recommended) */}
        {/* <meta
          property="og:image"
          content="https://undersigned.in/og/cghs-rates.png"
        /> */}

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Latest CGHS Package Rates | UnderSigned"
        />
        <meta
          name="twitter:description"
          content="Updated CGHS rates for Tier I/II/III cities—Super Speciality, NABH & Non-NABH, with General/Semi-Private/Private categories."
        />
        <meta
          name="twitter:image"
          content="https://undersigned.in/og/cghs-rates.png"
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
        "@id": "https://undersigned.in/pages/public/cghs-rates#webpage",
        "url": "https://undersigned.in/pages/public/cghs-rates",
        "name": "Latest CGHS Package Rates (Tier I, II & III)",
        "description": "Updated CGHS package rates for Tier I/II/III cities across Super Speciality, NABH and Non-NABH hospitals, with General/Semi-Private/Private categories.",
        "isPartOf": { "@id": "https://undersigned.in/#website" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://undersigned.in/pages/public/cghs-rates#breadcrumb",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://undersigned.in/" },
          { "@type": "ListItem", "position": 2, "name": "CGHS Rates", "item": "https://undersigned.in/pages/public/cghs-rates" }
        ]
      }
    ]
  }
  `}</script>
      </Helmet>
      <CghsPageHeader
        current="rates"
        title="CGHS package rates"
        description={
          effectiveLabel
            ? "Rate list effective " + effectiveLabel
            : "Compare package rates and build an estimate."
        }
      />
      <section
        id="cghs-rate-filters"
        aria-label="Rate filters"
        className="grid gap-2 rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:grid-cols-[minmax(0,1fr)_19rem] sm:items-start"
      >
        <form
          role="search"
          aria-label="Search CGHS procedures"
          onSubmit={(event) => {
            event.preventDefault();
            setFilters((current) =>
              current.query === wantedQuery && current.page === 1
                ? current
                : { query: wantedQuery, page: 1 },
            );
          }}
        >
          <CghsSearch
            compact
            id="cghs-rate-search"
            label="Search procedures"
            value={q}
            onChange={setQ}
            placeholder="Search by procedure, code or specialty"
            hint={
              q.trim().length === 1
                ? "Enter at least 2 characters to search."
                : undefined
            }
          />
        </form>
        <div className="grid grid-cols-2 gap-2">
          <CghsSelect
            id="cghs-tier"
            label="City tier"
            value={tier}
            onChange={setTier}
            options={TIERS}
          />
          <CghsSelect
            id="cghs-entitlement"
            label="Ward entitlement"
            value={entitlement}
            onChange={setEntitlement}
            options={[...WARDS, { value: "ALL", label: "Compare all" }]}
          />
        </div>
      </section>
      <div className="my-3 flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2
            ref={resultsRef}
            tabIndex={-1}
            className="scroll-mt-3 text-xs sm:text-sm font-semibold text-slate-950"
          >
            {labelFor(TIERS, tier)} ·{" "}
            {entitlement === "ALL" ? "All wards" : labelFor(WARDS, entitlement)}
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="mt-0.5 text-xs text-slate-500"
          >
            {listError
              ? ""
              : busy
                ? "Updating…"
                : total
                  ? (filters.page - 1) * limit +
                    1 +
                    "–" +
                    Math.min(filters.page * limit, total) +
                    " of " +
                    total
                  : "0 procedures"}
          </p>
        </div>
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setGuidelinesOpen(true)}
            aria-label="Guidelines"
            title="CGHS guidelines"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-indigo-700"
          >
            <FiInfo aria-hidden="true" size={18} />
          </button>
          <button
            type="button"
            onClick={() => setEstimateOpen(true)}
            aria-label="Open cost estimate"
            className="inline-flex min-h-8 min-w-0 max-w-full flex-wrap items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-2.5 text-xs font-semibold text-indigo-800 shadow-sm hover:bg-indigo-50"
          >
            <FiClipboard aria-hidden="true" />
            Estimate
            <span className="min-w-5 rounded-full bg-indigo-700 px-1.5 text-center text-xs leading-5 text-white">
              {estimateQuantity(estimateItems)}
            </span>
          </button>
        </div>
      </div>
      <p className="sr-only" role="status">
        {announcement}
      </p>
      {listError ? (
        <CghsNotice
          title="Rates are unavailable"
          onRetry={() => setReload((value) => value + 1)}
        >
          {listError}
        </CghsNotice>
      ) : busy ? (
        <CghsLoading message="Loading procedures…" />
      ) : !items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center">
          <h3 className="font-semibold text-slate-950">No procedures found</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Try a shorter name, another specialty or the CGHS code.
          </p>
          {q ? (
            <button
              type="button"
              onClick={() => setQ("")}
              className="mt-3 min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-indigo-700"
            >
              Clear procedure search
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {failedDetails ? (
            <div className="mb-2 lg:mb-0">
              <CghsNotice
                title={
                  changedRateSet
                    ? "The rate list has changed"
                    : "Some rates could not be loaded"
                }
                onRetry={() =>
                  changedRateSet
                    ? setReload((value) => value + 1)
                    : setDetailRetry((value) => value + 1)
                }
              >
                {changedRateSet
                  ? "Refresh the results to use the current rate list."
                  : "Loaded rates are still available. Try again to load the missing rates."}
              </CghsNotice>
            </div>
          ) : null}
          {entitlement !== "ALL" ? (
            <div
              aria-hidden="true"
              className="mb-2 hidden grid-cols-[minmax(14rem,1.6fr)_repeat(3,minmax(0,1fr))] gap-3 rounded-lg bg-slate-100/80 px-4 py-2 text-[11px] font-semibold text-slate-500 lg:grid"
            >
              <span>Procedure</span>
              {FACILITIES.map((f) => (
                <span key={f.value} className="pr-[6.5rem] text-right">
                  {f.label}
                </span>
              ))}
            </div>
          ) : null}
          <div
            className={
              entitlement !== "ALL"
                ? "space-y-2 md:grid md:grid-cols-2 md:gap-3 md:space-y-0 lg:block lg:space-y-2"
                : "space-y-2"
            }
          >
            {items.map((item) => {
              const detail =
                  details[item.cghsCode]?.rateSetId === rateSetId
                    ? details[item.cghsCode]
                    : undefined,
                procedure = detail?.procedure;
              return (
                <article
                  key={item.cghsCode}
                  className={
                    "min-w-0 rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm transition-shadow motion-reduce:transition-none hover:shadow-md sm:p-4 " +
                    (entitlement !== "ALL"
                      ? "lg:grid lg:grid-cols-[minmax(14rem,1.6fr)_repeat(3,minmax(0,1fr))] lg:items-center lg:gap-3"
                      : "")
                  }
                >
                  <div className="mb-1">
                    <p className="mb-1 text-[10px] font-semibold leading-4 tracking-wide text-indigo-600">
                      {item.cghsCode}
                      {item.speciality ? (
                        <span className="font-normal tracking-normal text-slate-400">
                          {" "}
                          · {item.speciality}
                        </span>
                      ) : null}
                    </p>
                    <h3 className="text-[13px] font-semibold leading-[18px] sm:text-sm sm:leading-5 text-slate-950">
                      {item.name}
                    </h3>
                  </div>
                  {detail?.status === "error" ? (
                    <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 lg:col-span-3">
                      Rates are unavailable for this procedure. Use Try again
                      above.
                    </p>
                  ) : !procedure ? (
                    <div className="lg:col-span-3">
                      <CghsLoading message="Loading procedure rates…" />
                    </div>
                  ) : (
                    <div
                      className={
                        "divide-y divide-slate-100 " +
                        (visibleWards.length === 1
                          ? "lg:contents lg:divide-y-0"
                          : "")
                      }
                    >
                      {FACILITIES.map((facility) => (
                        <div
                          key={facility.value}
                          className={
                            "cghs-rate-row " +
                            (visibleWards.length > 1
                              ? "py-2 md:grid md:grid-cols-[7rem_minmax(0,1fr)] md:items-start md:gap-2"
                              : "lg:min-w-0 lg:border-l lg:border-slate-100 lg:pl-3")
                          }
                        >
                          <h4
                            className={
                              (visibleWards.length > 1
                                ? "mb-1 block"
                                : "hidden") +
                              " text-[11px] font-medium leading-4 text-slate-600"
                            }
                          >
                            {facility.label}
                          </h4>
                          <div
                            className={
                              "grid gap-1.5 " +
                              (visibleWards.length > 1 ? "sm:grid-cols-3" : "")
                            }
                            data-ward-count={visibleWards.length}
                          >
                            {visibleWards.map((ward) => {
                              const cell =
                                  procedure.rates?.[tier]?.[facility.value]?.[
                                    ward.value
                                  ],
                                id = [
                                  rateSetId,
                                  item.cghsCode,
                                  tier,
                                  facility.value,
                                  ward.value,
                                ].join(":"),
                                entry = estimateItems.find(
                                  (item) => item.id === id,
                                ),
                                context = estimateLabel({
                                  cghsCode: item.cghsCode,
                                  tier,
                                  facility: facility.value,
                                  ward: ward.value,
                                });
                              return (
                                <CghsRateChoice
                                  key={ward.value}
                                  available={hasRate(cell)}
                                  selected={Boolean(entry)}
                                  text={formatRate(cell)}
                                  context={context}
                                  wardLabel={ward.label}
                                  facilityLabel={facility.label}
                                  showWard={visibleWards.length > 1}
                                  quantity={entry ? quantityOf(entry) : 1}
                                  onToggle={() =>
                                    toggleRate(
                                      procedure,
                                      facility.value,
                                      ward.value,
                                      cell,
                                    )
                                  }
                                  onQuantityChange={(value) =>
                                    changeQuantity(id, value)
                                  }
                                />
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <CghsPagination
            page={filters.page}
            totalPages={totalPages}
            disabled={busy}
            label="Procedure results pages"
            onChange={(page) => {
              setFilters((current) => ({ ...current, page }));
              scrollToResults(resultsRef);
            }}
          />
          <a
            href="#cghs-rate-filters"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 underline underline-offset-4"
          >
            Back to filters
          </a>
        </>
      )}
      {/* Tier-wise CGHS Cities */}
      <div className="mt-4 border-t border-gray-200 pt-3">
        <details className="group bg-gray-50 rounded-xl shadow-sm">
          <summary className="flex items-center justify-between cursor-pointer px-4 py-3 text-sm md:text-base font-semibold text-blue-800">
            <span>📍 CGHS Cities (Tier-wise)</span>
            <span className="text-gray-400 group-open:rotate-180 transition-transform motion-reduce:transition-none">
              ▲
            </span>
          </summary>

          <div className="px-4 pb-4 pt-2 text-sm text-gray-700 space-y-4">
            {/* Tier I */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                Tier I Cities
              </h4>
              <div className="flex flex-wrap gap-2">
                {[
                  "Hyderabad (UA)",
                  "Delhi (UA)",
                  "Ahmedabad (UA)",
                  "Bengaluru (UA)",
                  "Mumbai (UA)",
                  "Pune (UA)",
                  "Chennai (UA)",
                  "Kolkata (UA)",
                ].map((city) => (
                  <span
                    key={city}
                    className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>

            {/* Tier II */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                Tier II Cities
              </h4>
              <div className="flex flex-wrap gap-2">
                {[
                  "Vijayawada",
                  "Warangal",
                  "Visakhapatnam",
                  "Guntur",
                  "Nellore",
                  "Guwahati",
                  "Patna",
                  "Chandigarh",
                  "Durg-Bhilai",
                  "Raipur",
                  "Rajkot",
                  "Jamnagar",
                  "Bhavnagar",
                  "Vadodara",
                  "Surat",
                  "Faridabad",
                  "Gurgaon",
                  "Srinagar",
                  "Jammu",
                  "Jamshedpur",
                  "Dhanbad",
                  "Ranchi Bokaro",
                  "Belgaum",
                  "Hubli-Dharwad",
                  "Mangalore",
                  "Mysore",
                  "Gulbarga",
                  "Kozhikode",
                  "Kochi",
                  "Thiruvananthapuram",
                  "Thrissur",
                  "Malappuram",
                  "Kannur",
                  "Kollam",
                  "Gwalior",
                  "Indore",
                  "Bhopal",
                  "Jabalpur",
                  "Ujjain",
                  "Amravati",
                  "Nagpur",
                  "Aurangabad",
                  "Nashik",
                  "Bhiwandi",
                  "Solapur",
                  "Kolhapur",
                  "Vasai-Virar",
                  "Malegaon",
                  "Nanded-Waghala",
                  "Sangli",
                  "Cuttack",
                  "Bhubaneswar",
                  "Raurkela",
                  "Puducherry",
                  "Amritsar",
                  "Jalandhar",
                  "Ludhiana",
                  "Bikaner",
                  "Jaipur",
                  "Jodhpur",
                  "Kota",
                  "Ajmer",
                  "Salem",
                  "Tiruppur",
                  "Coimbatore",
                  "Tiruchirappalli",
                  "Madurai",
                  "Erode",
                  "Moradabad",
                  "Meerut",
                  "Ghaziabad",
                  "Aligarh",
                  "Agra",
                  "Bareilly",
                  "Lucknow",
                  "Kanpur",
                  "Allahabad",
                  "Gorakhpur",
                  "Varanasi",
                  "Saharanpur",
                  "Noida",
                  "Firozabad",
                  "Jhansi",
                  "Dehradun",
                  "Asansol",
                  "Siliguri",
                  "Durgapur",
                ].map((city) => (
                  <span
                    key={city}
                    className="px-3 py-1 rounded-full bg-teal-100 text-teal-700 text-xs"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>
            {/* Tier III */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                Tier III Cities
              </h4>
              <p className="text-sm text-gray-600">
                Cities not mentioned above are Tier III
              </p>
            </div>
          </div>
        </details>

        {/* <p className="mt-3 text-xs text-gray-500 text-center">
          City classification as per CGHS guidelines for rate applicability.  
        </p> */}
      </div>

      <CghsGuidelinesModal
        open={guidelinesOpen}
        onClose={() => setGuidelinesOpen(false)}
      />
      <CghsCostEstimate
        open={estimateOpen}
        onOpen={() => setEstimateOpen(true)}
        onClose={() => setEstimateOpen(false)}
        onQuantityChange={changeQuantity}
        items={estimateItems}
        onRemove={(id) =>
          setEstimateItems((current) =>
            current.filter((item) => item.id !== id),
          )
        }
        onClear={() => setEstimateItems([])}
      />
      <div className="mt-4 border-t border-slate-200 pt-3">
        <div className="mb-2 flex items-center gap-2">
          <CghsShareButton
            title="CGHS package rates"
            text="Look up CGHS package rates and guidelines on Undersigned."
            url={window.location.href}
            label="Share CGHS rates"
          />
          <span className="text-xs text-slate-500">Share this rate list</span>
        </div>
        <PageFeedback pageSlug="/cghs-rates" />
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Rates are subject to change. Verify the applicable rates and package
          conditions at the time of billing.
        </p>
      </div>
    </main>
  );
}
