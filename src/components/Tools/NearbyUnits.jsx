import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { SERVER_ORIGIN } from "../../util/serverConfig";
import CghsUnitTable from "./CghsUnitTable";
import {
  CghsSearch,
  CghsSelect,
  CghsPagination,
  CghsNotice,
  CghsLoading,
  UnitTypeFilter,
} from "./cghs/CghsCommon";
import { filterUnits, scrollToResults } from "./cghs/cghsUtils";
export default function NearbyUnits({
  userLocation,
  error,
  onMoreOptions,
  enabled = true,
  locating = false,
  onLocate,
  onCity,
}) {
  const [radius, setRadius] = useState(5000),
    [units, setUnits] = useState([]),
    [loading, setLoading] = useState(false),
    [fetchError, setFetchError] = useState("");
  const [query, setQuery] = useState(""),
    [type, setType] = useState(""),
    [currentPage, setCurrentPage] = useState(1),
    [reload, setReload] = useState(0);
  const cache = useRef(new Map()),
    resultsRef = useRef(null),
    lat = userLocation?.lat,
    lng = userLocation?.lng;
  const key = [lat, lng, radius].join(":");
  useEffect(() => {
    if (!enabled || error || !Number.isFinite(lat) || !Number.isFinite(lng))
      return;
    const controller = new AbortController();
    setFetchError("");
    setCurrentPage(1);
    if (cache.current.has(key)) {
      setUnits(cache.current.get(key));
      setLoading(false);
      return;
    }
    setLoading(true);
    axios
      .get(SERVER_ORIGIN + "/api/v1/public/cghsUnits/nearby", {
        params: { lat, lng, radius },
        signal: controller.signal,
        timeout: 12000,
      })
      .then((response) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(response.data))
          throw new Error("Invalid nearby response");
        cache.current.set(key, response.data);
        setUnits(response.data);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.code !== "ERR_CANCELED")
          setFetchError(
            "Nearby centres could not be loaded. Check your connection and try again.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [enabled, error, lat, lng, radius, key, reload]);
  const filtered = useMemo(
    () => filterUnits(units, query, type),
    [units, query, type],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / 10)),
    page = Math.min(currentPage, totalPages),
    current = filtered.slice((page - 1) * 10, page * 10);
  function retry() {
    cache.current.delete(key);
    setReload((value) => value + 1);
  }
  if (locating)
    return (
      <CghsLoading message="Finding your location… Allow location access if your browser asks." />
    );
  if (error)
    return (
      <div className="space-y-3">
        <CghsNotice title="Location is unavailable" onRetry={onLocate}>
          {error}
        </CghsNotice>
        <button
          type="button"
          onClick={onCity}
          className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-indigo-700"
        >
          Search by city instead
        </button>
      </div>
    );
  if (!userLocation)
    return (
      <div className="rounded-xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-6">
        <p className="text-sm leading-6 text-slate-600">
          Use your location to find listed centres within 2, 5 or 10 km.
        </p>
        <button
          type="button"
          onClick={onLocate}
          className="mt-3 min-h-11 rounded-xl bg-indigo-700 px-4 text-sm font-semibold text-white"
        >
          Use my location
        </button>
      </div>
    );
  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="grid items-center gap-2 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <CghsSearch
            compact
            id="cghs-nearby-search"
            label="Search nearby centres"
            value={query}
            onChange={(value) => {
              setQuery(value);
              setCurrentPage(1);
            }}
            placeholder="Name, specialty or area"
          />
          <div className="grid grid-cols-2 gap-2">
            <CghsSelect
              id="cghs-radius"
              label="Distance from you"
              value={String(radius)}
              onChange={(value) => {
                setRadius(Number(value));
                setCurrentPage(1);
              }}
              options={[
                { value: "2000", label: "Within 2 km" },
                { value: "5000", label: "Within 5 km" },
                { value: "10000", label: "Within 10 km" },
              ]}
            />
            <UnitTypeFilter
              compact
              value={type}
              onChange={(value) => {
                setType(value);
                setCurrentPage(1);
              }}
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
          Centres within {radius / 1000} km
        </h2>
        <button
          type="button"
          onClick={onLocate}
          className="ml-auto min-h-11 rounded-lg px-2 text-xs font-semibold text-indigo-700"
        >
          Update location
        </button>
        <p
          role="status"
          aria-live="polite"
          className="text-xs tabular-nums text-slate-500"
        >
          {loading
            ? "Loading…"
            : fetchError
              ? ""
              : filtered.length + " centres"}
        </p>
      </div>
      {loading ? (
        <CghsLoading message="Loading nearby centres…" />
      ) : fetchError ? (
        <CghsNotice title="Nearby results are unavailable" onRetry={retry}>
          {fetchError}
        </CghsNotice>
      ) : filtered.length ? (
        <>
          <p className="mb-3 flex items-center gap-1.5 text-[11px] leading-4 text-slate-500">
            Closest first. Distances are in a straight line, not road distances.
          </p>
          <CghsUnitTable
            units={current}
            totalCount={filtered.length}
            onMoreOptions={onMoreOptions}
            showDistance
          />
          <CghsPagination
            page={page}
            totalPages={totalPages}
            onChange={(value) => {
              setCurrentPage(value);
              scrollToResults(resultsRef);
            }}
            label="Nearby results pages"
          />
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
          <h3 className="font-semibold text-slate-900">
            No nearby centres match
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Try a larger distance, clear your filters or search by city.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {query || type ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setType("");
                  setCurrentPage(1);
                }}
                className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold"
              >
                Clear nearby filters
              </button>
            ) : null}
            <button
              type="button"
              onClick={onCity}
              className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-indigo-700"
            >
              Search by city
            </button>
          </div>
        </div>
      )}
    </>
  );
}
NearbyUnits.propTypes = {
  userLocation: PropTypes.shape({
    lat: PropTypes.number,
    lng: PropTypes.number,
  }),
  error: PropTypes.string,
  onMoreOptions: PropTypes.func.isRequired,
  enabled: PropTypes.bool,
  locating: PropTypes.bool,
  onLocate: PropTypes.func.isRequired,
  onCity: PropTypes.func.isRequired,
};
