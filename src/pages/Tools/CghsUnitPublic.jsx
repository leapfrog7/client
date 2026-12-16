import { pageFrame } from "../../components/layout/pageFrame";
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Helmet } from "react-helmet-async";
import { SERVER_ORIGIN } from "../../util/serverConfig";
import PageFeedback from "../../components/PageFeedback";
import CghsUnitTable from "../../components/Tools/CghsUnitTable";
import CghsUnitModal from "../../components/Tools/CghsUnitModal";
import NearbyUnits from "../../components/Tools/NearbyUnits";
import {
  CghsPageHeader,
  CghsSelect,
  CghsSearch,
  CghsPagination,
  CghsNotice,
  CghsLoading,
  UnitTypeFilter,
} from "../../components/Tools/cghs/CghsCommon";
import {
  filterUnits,
  scrollToResults,
} from "../../components/Tools/cghs/cghsUtils";
const BASE_URL = SERVER_ORIGIN + "/api/v1/public/cghsUnits";
export default function CghsUnitPublic() {
  const [units, setUnits] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [selectedCity, setSelectedCity] = useState("Delhi"),
    [searchTerm, setSearchTerm] = useState(""),
    [type, setType] = useState("");
  const [currentPage, setCurrentPage] = useState(1),
    [reload, setReload] = useState(0),
    [selectedUnit, setSelectedUnit] = useState(null);
  const [viewMode, setViewMode] = useState("city"),
    [userLocation, setUserLocation] = useState(null),
    [locating, setLocating] = useState(false),
    [nearbyError, setNearbyError] = useState("");
  const resultsRef = useRef(null),
    geoSequence = useRef(0),
    itemsPerPage = 10;
  useEffect(
    () => () => {
      geoSequence.current++;
    },
    [],
  );
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    axios
      .get(BASE_URL, { signal: controller.signal, timeout: 12000 })
      .then((response) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(response.data))
          throw new Error("Invalid unit response");
        setUnits(response.data);
        setCurrentPage(1);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.code !== "ERR_CANCELED")
          setError(
            "The centres could not be loaded. Check your connection and try again.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload]);
  const cities = useMemo(
    () =>
      [
        ...new Set([
          "Delhi",
          "Gurugram",
          "Faridabad",
          "Ghaziabad",
          "Noida",
          // Regional catch-all values are not individual city choices.
          ...units
            .map((unit) => unit.address?.city)
            .filter(
              (city) =>
                city && !/^delhi[\s/–—-]*ncr$/i.test(String(city).trim()),
            ),
        ]),
      ].sort((a, b) => a.localeCompare(b)),
    [units],
  );
  const filteredUnits = useMemo(
    () => filterUnits(units, searchTerm, type, selectedCity),
    [units, searchTerm, type, selectedCity],
  );
  const totalPages = Math.max(
      1,
      Math.ceil(filteredUnits.length / itemsPerPage),
    ),
    page = Math.min(currentPage, totalPages);
  const currentUnits = filteredUnits.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );
  const changeFilter = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };
  function locate() {
    const sequence = ++geoSequence.current;
    setNearbyError("");
    setLocating(true);
    if (!navigator.geolocation) {
      setNearbyError(
        "Location is not available in this browser. You can still search by city.",
      );
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (sequence !== geoSequence.current) return;
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocating(false);
      },
      (err) => {
        if (sequence !== geoSequence.current) return;
        setUserLocation(null);
        setLocating(false);
        setNearbyError(
          err.code === 1
            ? "Location access is off. Allow it in your browser settings and try again, or search by city."
            : err.code === 3
              ? "Finding your location took too long. Try again, or search by city."
              : "Your location could not be found. Try again, or search by city.",
        );
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    );
  }
  function changeMode(mode) {
    if (mode === viewMode) return;
    setViewMode(mode);
    if (mode === "city") {
      geoSequence.current++;
      setLocating(false);
    } else if (!userLocation && !locating) locate();
  }
  function resetFilters() {
    setSelectedCity("Delhi");
    setSearchTerm("");
    setType("");
    setCurrentPage(1);
  }
  return (
    <main className={pageFrame + " cghs-page [overflow-wrap:anywhere] [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-indigo-500 [&_:focus-visible]:outline-offset-2 rounded-2xl bg-slate-50/70 py-4 sm:py-6 lg:py-7"}>
      <Helmet>
        {/* Primary */}
        <title>
          CGHS Units in Delhi NCR | Hospitals, Labs & Wellness Centres |
          UnderSigned
        </title>
        <meta
          name="description"
          content="Browse CGHS empanelled hospitals, diagnostic labs and wellness centres in Delhi NCR. Filter by city, search by specialty/locality, view details and get Google Maps directions."
        />
        <link
          rel="canonical"
          href="https://undersigned.in/pages/public/cghs-units"
        />

        {/* Indexing */}
        <meta
          name="robots"
          content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        />

        {/* App / Theme */}
        <meta name="theme-color" content="#1e40af" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="UnderSigned" />
        <meta
          property="og:title"
          content="CGHS Units in Delhi NCR | UnderSigned"
        />
        <meta
          property="og:description"
          content="Search CGHS empanelled hospitals, labs and wellness centres in Delhi NCR with directions and detailed information."
        />
        <meta
          property="og:url"
          content="https://undersigned.in/pages/public/cghs-units"
        />
        {/* Replace with a real absolute URL image (1200×630 recommended) */}
        {/* <meta property="og:image" content="https://undersigned.in/og/cghs-units.png" /> */}

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="CGHS Units in Delhi NCR | UnderSigned"
        />
        <meta
          name="twitter:description"
          content="Browse CGHS empanelled centres in Delhi NCR. Search by city, specialty or locality and get directions."
        />
        <meta
          name="twitter:image"
          content="https://undersigned.in/og/cghs-units.png"
        />

        {/* Structured Data: WebPage + Breadcrumb + ItemList (directory page) */}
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
        "@id": "https://undersigned.in/pages/public/cghs-units#webpage",
        "url": "https://undersigned.in/pages/public/cghs-units",
        "name": "CGHS Units in Delhi NCR",
        "description": "Directory of CGHS empanelled hospitals, labs and wellness centres in Delhi NCR with search and directions.",
        "isPartOf": { "@id": "https://undersigned.in/#website" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://undersigned.in/pages/public/cghs-units#breadcrumb",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://undersigned.in/" },
          { "@type": "ListItem", "position": 2, "name": "CGHS Units", "item": "https://undersigned.in/pages/public/cghs-units" }
        ]
      },
      {
        "@type": "ItemList",
        "@id": "https://undersigned.in/pages/public/cghs-units#items",
        "name": "CGHS Empanelled Centres (Delhi NCR)",
        "itemListOrder": "https://schema.org/ItemListOrderAscending",
        "numberOfItems": ${filteredUnits?.length ?? 0}
      }
    ]
  }
  `}</script>
      </Helmet>
      <CghsPageHeader
        current="units"
        title="CGHS hospitals & labs"
        description="Search empanelled centres and plan your visit."
      />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-600">Find a centre</p>
        <div
          className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
          role="group"
          aria-label="Find centres by"
        >
          {[
            ["city", "By city"],
            ["nearby", "Near me"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={viewMode === value}
              onClick={() => changeMode(value)}
              className={
                "inline-flex min-h-8 items-center justify-center rounded-lg px-3 text-xs font-semibold " +
                (viewMode === value
                  ? "bg-indigo-700 text-white shadow-sm"
                  : "text-slate-600 hover:bg-white")
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <section hidden={viewMode !== "city"} aria-label="Search centres by city">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
          <div className="grid items-center gap-2 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <CghsSearch
              compact
              id="cghs-unit-search"
              label="Search centres"
              value={searchTerm}
              onChange={changeFilter(setSearchTerm)}
              placeholder="Name, specialty or area"
            />
            <div className="grid grid-cols-2 gap-2">
              <CghsSelect
                id="cghs-city"
                label="City"
                value={selectedCity}
                onChange={changeFilter(setSelectedCity)}
                options={[
                  { value: "", label: "All cities" },
                  ...cities.map((city) => ({ value: city, label: city })),
                ]}
              />
              <UnitTypeFilter
                compact
                value={type}
                onChange={changeFilter(setType)}
              />
            </div>
          </div>
        </div>
        <div className="mb-2 mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2
            ref={resultsRef}
            tabIndex={-1}
            className="scroll-mt-3 text-[13px] font-semibold text-slate-900 sm:text-sm"
          >
            {selectedCity
              ? "Centres in " + selectedCity
              : "Centres in all cities"}
          </h2>
          {selectedCity !== "Delhi" || searchTerm || type ? (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto min-h-11 rounded-lg px-2 text-xs font-semibold text-indigo-700"
              aria-label="Reset filters"
            >
              Reset
            </button>
          ) : null}
          <p
            role="status"
            aria-live="polite"
            className="text-xs tabular-nums text-slate-500"
          >
            {loading
              ? "Loading…"
              : error
                ? ""
                : filteredUnits.length
                  ? (page - 1) * itemsPerPage +
                    1 +
                    "–" +
                    Math.min(page * itemsPerPage, filteredUnits.length) +
                    " of " +
                    filteredUnits.length +
                    " centres"
                  : "0 centres"}
          </p>
        </div>
        {loading ? (
          <CghsLoading message="Loading centres…" />
        ) : error ? (
          <CghsNotice
            title="Centres are unavailable"
            onRetry={() => setReload((value) => value + 1)}
          >
            {error}
          </CghsNotice>
        ) : filteredUnits.length ? (
          <>
            <CghsUnitTable
              units={currentUnits}
              totalCount={filteredUnits.length}
              onMoreOptions={setSelectedUnit}
            />
            <CghsPagination
              page={page}
              totalPages={totalPages}
              onChange={(value) => {
                setCurrentPage(value);
                scrollToResults(resultsRef);
              }}
            />
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
            <h3 className="font-semibold text-slate-900">
              No centres match your filters
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Try another city, a shorter name or a different specialty.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-indigo-700"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
      <section hidden={viewMode !== "nearby"} aria-label="Nearby centres">
        <NearbyUnits
          enabled={viewMode === "nearby"}
          onMoreOptions={setSelectedUnit}
          userLocation={userLocation}
          error={nearbyError}
          locating={locating}
          onLocate={locate}
          onCity={() => changeMode("city")}
        />
      </section>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <PageFeedback pageSlug="/cghs-units" />
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Empanelment, contact details and services may change. Confirm current
          availability with the centre before visiting.
        </p>
      </div>
      <CghsUnitModal
        isOpen={Boolean(selectedUnit)}
        unit={selectedUnit}
        onClose={() => setSelectedUnit(null)}
      />
    </main>
  );
}
