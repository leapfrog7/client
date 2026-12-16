import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiMapPin,
  FiX,
  FiAlertCircle,
} from "react-icons/fi";
import {
  SELECT_CLASS,
  cityNeedsReview,
  needsReview,
  statusClass,
  validityEnded,
  validityLabel,
  STATUSES,
} from "./cghsAdminUtils";
export default function CghsUnitList({ units, cities, onEdit, onDelete }) {
  const [query, setQuery] = useState(""),
    [city, setCity] = useState(""),
    [type, setType] = useState(""),
    [status, setStatus] = useState(""),
    [reviewOnly, setReviewOnly] = useState(false),
    [currentPage, setCurrentPage] = useState(1),
    limit = 10;
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return units.filter(
      (unit) =>
        (!city ||
          (city === "__review__"
            ? cityNeedsReview(unit)
            : String(unit.address?.city || "")
                .trim()
                .toLocaleLowerCase() === city.toLocaleLowerCase())) &&
        (!type || unit.type === type) &&
        (!status || (unit.status || "Unknown") === status) &&
        (!reviewOnly || needsReview(unit)) &&
        (!needle ||
          [
            unit.name,
            unit.cghsCode,
            ...Object.values(unit.address || {}),
            ...(unit.empanelledFor || []),
          ]
            .filter(Boolean)
            .join(" ")
            .toLocaleLowerCase()
            .includes(needle)),
    );
  }, [units, query, city, type, status, reviewOnly]);
  const pages = Math.max(1, Math.ceil(filtered.length / limit)),
    page = Math.min(currentPage, pages),
    shown = filtered.slice((page - 1) * limit, page * limit),
    active = Boolean(query || city || type || status || reviewOnly),
    reviewCount = units.filter(needsReview).length;
  useEffect(() => {
    setCurrentPage(1);
  }, [query, city, type, status, reviewOnly]);
  useEffect(() => {
    if (currentPage > pages) setCurrentPage(pages);
  }, [currentPage, pages]);
  function clear() {
    setQuery("");
    setCity("");
    setType("");
    setStatus("");
    setReviewOnly(false);
    setCurrentPage(1);
  }
  function badge(unit) {
    return (
      <span
        className={
          "inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold " +
          statusClass(unit.status)
        }
      >
        {unit.status || "Unknown"}
      </span>
    );
  }
  function actions(unit) {
    return (
      <div className="flex shrink-0 items-center justify-end gap-1">
        <button
          type="button"
          onClick={() => onEdit(unit)}
          aria-label={"Edit " + unit.name}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
        >
          <FiEdit2 aria-hidden="true" size={13} />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(unit)}
          aria-label={"Delete " + unit.name}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
        >
          <FiTrash2 aria-hidden="true" size={15} />
        </button>
      </div>
    );
  }
  const regionCount = units.filter(cityNeedsReview).length;
  return (
    <section aria-label="CGHS units directory" className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
        <div className="grid gap-2 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="relative min-w-0">
            <label htmlFor="admin-unit-search" className="sr-only">
              Search units
            </label>
            <FiSearch
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="admin-unit-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, service, address or CGHS code"
              className="min-h-10 w-full min-w-0 rounded-lg border border-slate-200 py-2 pl-9 pr-9 text-base placeholder:text-xs focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear unit search"
                onClick={() => setQuery("")}
                className="absolute right-0 top-0 flex h-10 w-9 items-center justify-center text-slate-400"
              >
                <FiX aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <div className="grid min-w-0 grid-cols-3 gap-2">
            <label className="min-w-0">
              <span className="sr-only">City filter</span>
              <select
                aria-label="City filter"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={SELECT_CLASS}
              >
                <option value="">All cities</option>
                {regionCount ? (
                  <option value="__review__">
                    City needs review ({regionCount})
                  </option>
                ) : null}
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-0">
              <span className="sr-only">Type filter</span>
              <select
                aria-label="Type filter"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={SELECT_CLASS}
              >
                <option value="">All types</option>
                <option value="Hospital">Hospital</option>
                <option value="Lab">Lab</option>
              </select>
            </label>
            <label className="min-w-0">
              <span className="sr-only">Status filter</span>
              <select
                aria-label="Status filter"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={SELECT_CLASS}
              >
                <option value="">All statuses</option>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
          <button
            type="button"
            aria-pressed={reviewOnly}
            title="Review missing city/address, ended validity or non-active empanelment."
            onClick={() => setReviewOnly((v) => !v)}
            className={
              "inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium " +
              (reviewOnly
                ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
                : "text-slate-500 hover:bg-slate-50")
            }
          >
            <FiAlertCircle aria-hidden="true" size={13} />
            Needs review{" "}
            <span className="font-semibold tabular-nums">{reviewCount}</span>
          </button>
          {active ? (
            <button
              type="button"
              onClick={clear}
              className="min-h-8 px-2 text-xs font-semibold text-indigo-700"
            >
              Clear filters
            </button>
          ) : (
            <p className="text-[11px] text-slate-500">
              Filters apply instantly
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h2 className="text-[13px] font-semibold text-slate-900">Directory</h2>
        <p
          role="status"
          aria-live="polite"
          className="text-xs tabular-nums text-slate-500"
        >
          {filtered.length
            ? (page - 1) * limit +
              1 +
              "–" +
              Math.min(page * limit, filtered.length) +
              " of " +
              filtered.length +
              " units"
            : "0 units"}
        </p>
      </div>
      {!shown.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
          <h3 className="text-sm font-semibold text-slate-900">
            {units.length
              ? "No units match your filters"
              : "No units in the directory yet"}
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {units.length
              ? "Try another name, city or status."
              : "Use Add unit to create your first listing."}
          </p>
          {active ? (
            <button
              type="button"
              onClick={clear}
              className="mt-3 min-h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-indigo-700"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="grid gap-2 md:grid-cols-2 lg:hidden">
            {shown.map((unit) => (
              <article
                key={unit._id}
                className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] font-medium text-slate-500">
                      {unit.type} · {unit.accreditation || "Unknown"}
                      {unit.cghsCode ? " · " + unit.cghsCode : ""}
                    </p>
                    <h3 className="break-words text-[13px] font-semibold leading-5 text-slate-950">
                      {unit.name}
                    </h3>
                  </div>
                  {badge(unit)}
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-slate-500">
                  <FiMapPin className="mt-1 shrink-0" aria-hidden="true" />
                  <span>
                    {[
                      unit.address?.line1,
                      unit.address?.city,
                      unit.address?.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Address not recorded"}
                  </span>
                </p>
                {cityNeedsReview(unit) ? (
                  <p className="mt-1 text-[11px] font-medium text-amber-800">
                    City needs review
                  </p>
                ) : null}
                <p
                  className={
                    "mt-1 text-[11px] " +
                    (validityEnded(unit) ? "text-amber-800" : "text-slate-500")
                  }
                >
                  {validityLabel(unit)}
                  {validityEnded(unit) ? " · validity ended" : ""}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                  <p className="min-w-0 truncate text-[11px] text-slate-500">
                    {unit.empanelledFor?.length
                      ? "Services: " + unit.empanelledFor.length
                      : "Services not recorded"}
                  </p>
                  {actions(unit)}
                </div>
              </article>
            ))}
          </div>
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white lg:block">
            <table className="w-full table-fixed text-left text-xs">
              <caption className="sr-only">CGHS units directory</caption>
              <thead className="bg-slate-50 text-[11px] text-slate-500">
                <tr>
                  <th className="w-[35%] px-4 py-3 font-semibold">Centre</th>
                  <th className="w-[28%] px-4 py-3 font-semibold">Location</th>
                  <th className="w-[22%] px-4 py-3 font-semibold">
                    Empanelment
                  </th>
                  <th className="w-[15%] px-3 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((unit) => (
                  <tr key={unit._id} className="align-top hover:bg-slate-50/50">
                    <td className="px-4 py-3">
                      <p className="break-words text-[13px] font-semibold leading-5 text-slate-950">
                        {unit.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {unit.type} · {unit.accreditation || "Unknown"}
                        {unit.cghsCode ? " · " + unit.cghsCode : ""}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-500">
                        {unit.empanelledFor?.join(", ") ||
                          "Services not recorded"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-700">
                        {unit.address?.city || "City not recorded"}
                      </p>
                      <p className="mt-1 break-words text-[11px] leading-4 text-slate-500">
                        {[
                          unit.address?.line1,
                          unit.address?.line2,
                          unit.address?.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {cityNeedsReview(unit) ? (
                        <p className="mt-1 text-[11px] text-amber-800">
                          City needs review
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {badge(unit)}
                      <p
                        className={
                          "mt-1.5 text-[11px] " +
                          (validityEnded(unit)
                            ? "text-amber-800"
                            : "text-slate-500")
                        }
                      >
                        {validityLabel(unit)}
                      </p>
                      {validityEnded(unit) ? (
                        <p className="mt-1 text-[11px] text-amber-800">
                          Validity ended
                        </p>
                      ) : null}
                    </td>
                    <td className="px-2 py-3">{actions(unit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {pages > 1 ? (
        <nav
          aria-label="Unit pages"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs"
        >
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="min-h-9 rounded-lg px-2 font-semibold text-indigo-700 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-slate-500">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            disabled={page === pages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="min-h-9 rounded-lg px-2 font-semibold text-indigo-700 disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      ) : null}
    </section>
  );
}
CghsUnitList.propTypes = {
  units: PropTypes.array.isRequired,
  cities: PropTypes.arrayOf(PropTypes.string).isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
