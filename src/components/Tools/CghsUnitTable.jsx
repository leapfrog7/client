import { useId, useState } from "react";
import PropTypes from "prop-types";
import {
  FiMapPin,
  FiArrowUpRight,
  FiChevronDown,
  FiPlus,
  FiPhone,
} from "react-icons/fi";
import CghsShareButton from "./cghs/CghsShareButton";
import { mapUrl, unitAddress } from "./cghs/cghsUtils";
export default function CghsUnitTable({
  units,
  onMoreOptions,
  showDistance = false,
}) {
  const [expanded, setExpanded] = useState(null),
    prefix = useId();
  return (
    <div className="grid min-w-0 items-start gap-3 md:grid-cols-2">
      {units.map((unit) => {
        const specialties = (unit.empanelledFor || []).join(", "),
          address = unitAddress(unit),
          url = mapUrl(unit),
          isExpanded = expanded === unit._id;
        const distance = Number(unit.distance),
          hasDistance =
            showDistance && unit.distance != null && Number.isFinite(distance);
        const phone = String(
            unit.contact?.phone || unit.googleData?.formattedPhoneNumber || "",
          ),
          phoneDigits = phone.replace(/\D/g, ""),
          phoneUrl =
            /^[+()\d\s.-]+$/.test(phone) &&
            phoneDigits.length >= 7 &&
            phoneDigits.length <= 15
              ? "tel:" + phone.replace(/[^+\d]/g, "")
              : null;
        return (
          <article
            key={unit._id}
            className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md motion-reduce:transition-none"
          >
            <div className="p-3 sm:p-4">
              <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-medium leading-4">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                    <FiPlus aria-hidden="true" className="h-3.5 w-3.5" />
                  </span>
                  {unit.type || "Centre"}
                </span>
                {["NABH", "NABL"].includes(unit.accreditation) ? (
                  <span className="rounded-md bg-teal-50 px-1.5 py-0.5 font-semibold text-teal-800">
                    {unit.accreditation}
                  </span>
                ) : null}
                {unit.status && !["Active", "Unknown"].includes(unit.status) ? (
                  <span className="rounded-md bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800">
                    {unit.status}
                  </span>
                ) : null}
                {hasDistance ? (
                  <span className="ml-auto rounded-md bg-indigo-50 px-1.5 py-0.5 font-semibold tabular-nums text-indigo-700">
                    {(distance / 1000).toFixed(1)} km away
                  </span>
                ) : null}
              </div>
              <h3 className="text-[13px] font-semibold leading-5 text-slate-950 sm:text-[15px]">
                {unit.name}
              </h3>
              {address ? (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-[18px] text-slate-500 sm:text-[13px] sm:leading-5">
                  <FiMapPin
                    className="mt-0.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">{address}</span>
                </p>
              ) : null}
              {specialties ? (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={prefix + unit._id}
                  aria-label={
                    (isExpanded ? "Collapse" : "Show all") +
                    " specialties for " +
                    unit.name
                  }
                  onClick={() => setExpanded(isExpanded ? null : unit._id)}
                  className="relative mt-3 min-h-11 w-full rounded-lg bg-slate-50 px-2.5 py-2 pr-7 text-left hover:bg-indigo-50/60"
                >
                  <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Empanelled for
                  </span>
                  <span
                    id={prefix + unit._id}
                    className={
                      "text-xs leading-[18px] text-slate-700 " +
                      (isExpanded ? "block" : "line-clamp-2")
                    }
                  >
                    {specialties}
                  </span>
                  <FiChevronDown
                    aria-hidden="true"
                    className={
                      "absolute right-2.5 top-3 text-indigo-600 " +
                      (isExpanded ? "rotate-180" : "")
                    }
                  />
                </button>
              ) : null}
            </div>
            <div className="border-t border-slate-100 bg-slate-50/50 px-3 py-2 sm:px-4">
              <div
                className={
                  "grid items-center gap-1.5 " +
                  (phoneUrl
                    ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px_44px]"
                    : "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px]")
                }
              >
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg bg-indigo-700 px-2 text-xs font-semibold text-white hover:bg-indigo-800"
                  >
                    Directions <FiArrowUpRight aria-hidden="true" />
                  </a>
                ) : (
                  <span className="flex min-h-11 items-center justify-center text-center text-xs text-slate-500">
                    Map not listed
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onMoreOptions(unit)}
                  aria-label={"View details for " + unit.name}
                  className="min-h-11 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:text-indigo-700"
                >
                  Details
                </button>
                {phoneUrl ? (
                  <a
                    href={phoneUrl}
                    aria-label={"Call " + unit.name + " at " + phone}
                    title={"Call " + phone}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-indigo-700"
                  >
                    <FiPhone aria-hidden="true" />
                  </a>
                ) : null}
                <CghsShareButton
                  title={unit.name}
                  text={[
                    unit.name,
                    address,
                    specialties ? "Empanelled for: " + specialties : "",
                  ]
                    .filter(Boolean)
                    .join("\n")}
                  url={url || undefined}
                  label={"Share " + unit.name}
                />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
CghsUnitTable.propTypes = {
  units: PropTypes.array.isRequired,
  onMoreOptions: PropTypes.func.isRequired,
  showDistance: PropTypes.bool,
  totalCount: PropTypes.number,
};
