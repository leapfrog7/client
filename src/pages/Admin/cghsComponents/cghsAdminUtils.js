import { SERVER_ORIGIN } from "../../../util/serverConfig";
export const UNIT_API = SERVER_ORIGIN + "/api/v1/cghsUnitManagement";
export const CITIES = [
  "Delhi",
  "Gurugram",
  "Faridabad",
  "Ghaziabad",
  "Noida",
  "Mumbai",
  "Chennai",
  "Kolkata",
  "Hyderabad",
  "Bhopal",
  "Indore",
  "Bengaluru",
];
export const STATUSES = ["Active", "Expired", "Cancelled", "Unknown"];
export const ACCREDITATIONS = [
  "NABH",
  "Non-NABH",
  "NABL",
  "Non-NABL",
  "Unknown",
];
export const FIELD_CLASS =
  "min-h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-base leading-5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 sm:text-[13px]";
export const SELECT_CLASS =
  "min-h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-2 text-[13px] leading-5 text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50";
export const regionalCity = (value) =>
  /^delhi[\s/–—-]*ncr$/i.test(String(value || "").trim());
export const cityNeedsReview = (unit) =>
  !String(unit.address?.city || "").trim() || regionalCity(unit.address?.city);
export function cityChoices(units = []) {
  const map = new Map();
  for (const value of [...CITIES, ...units.map((u) => u.address?.city)]) {
    const city = String(value || "").trim();
    if (city && !regionalCity(city) && !map.has(city.toLowerCase()))
      map.set(city.toLowerCase(), city);
  }
  return [...map.values()].sort((a, b) => a.localeCompare(b));
}
export const dateOnly = (value) => {
  if (!value) return "";
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : "";
};
export function validityEnded(unit) {
  const end = dateOnly(unit.validity?.to),
    now = new Date(),
    today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
  return Boolean(end && end < today);
}
export const needsReview = (unit) =>
  cityNeedsReview(unit) ||
  !String(unit.address?.line1 || "").trim() ||
  ["Expired", "Cancelled", "Unknown"].includes(unit.status) ||
  validityEnded(unit);
export function validityLabel(unit) {
  const end = dateOnly(unit.validity?.to),
    start = dateOnly(unit.validity?.from),
    date = end || start;
  return date
    ? (end ? "Until " : "From ") +
        new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
    : "Validity not recorded";
}
export const statusClass = (value) =>
  value === "Active"
    ? "bg-emerald-50 text-emerald-800"
    : value === "Cancelled"
      ? "bg-rose-50 text-rose-800"
      : "bg-amber-50 text-amber-800";
export function draftFromUnit(unit) {
  return {
    name: unit?.name || "",
    type: unit?.type || "Hospital",
    accreditation: unit?.accreditation || (unit ? "Unknown" : "NABH"),
    cghsCode: unit?.cghsCode || "",
    line1: unit?.address?.line1 || "",
    line2: unit?.address?.line2 || "",
    city: unit?.address?.city || "",
    state: unit?.address?.state || "",
    pincode: unit?.address?.pincode || "",
    phone: unit?.contact?.phone || "",
    email: unit?.contact?.email || "",
    website: unit?.contact?.website || "",
    specialties: (unit?.empanelledFor || []).join("\n"),
    from: dateOnly(unit?.validity?.from),
    to: dateOnly(unit?.validity?.to),
    status: unit?.status || "Active",
    notes: unit?.notes || "",
  };
}
export function payloadFromDraft(draft, unit, googlePatch) {
  const payload = {
    name: draft.name.trim(),
    type: draft.type,
    accreditation: draft.accreditation,
    cghsCode: draft.cghsCode.trim() || null,
    address: {
      ...unit?.address,
      line1: draft.line1.trim(),
      line2: draft.line2.trim(),
      city: draft.city.trim(),
      state: draft.state.trim(),
      pincode: draft.pincode.trim(),
    },
    contact: {
      ...unit?.contact,
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      website: draft.website.trim(),
    },
    empanelledFor: draft.specialties
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean),
    validity: {
      ...unit?.validity,
      from: draft.from || null,
      to: draft.to || null,
    },
    status: draft.status,
    notes: draft.notes,
  };
  return { ...payload, ...googlePatch };
}
export const apiMessage = (error, fallback) =>
  error?.response?.data?.msg || error?.response?.data?.message || fallback;
