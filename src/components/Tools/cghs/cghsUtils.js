export const WARDS = [
  { value: "PRIVATE", label: "Private" },
  { value: "SEMI_PRIVATE", label: "Semi-private" },
  { value: "GENERAL", label: "General" },
];
export const TIERS = [
  { value: "TIER_I", label: "Tier I" },
  { value: "TIER_II", label: "Tier II" },
  { value: "TIER_III", label: "Tier III" },
];
export const FACILITIES = [
  { value: "SS", label: "Super speciality" },
  { value: "NABH", label: "NABH" },
  { value: "NON_NABH", label: "Non-NABH" },
];
export const labelFor = (options, value) =>
  options.find((option) => option.value === value)?.label || value;
export const isNumericRate = (value) =>
  value !== null &&
  value !== undefined &&
  String(value).trim() !== "" &&
  Number.isFinite(Number(value));
export const money = (value) => "₹" + Number(value).toLocaleString("en-IN");
export const formatRate = (cell) =>
  isNumericRate(cell?.amount)
    ? money(cell.amount)
    : String(cell?.raw || "").trim() || "Not listed";
export const hasRate = (cell) =>
  isNumericRate(cell?.amount) || Boolean(String(cell?.raw || "").trim());
export function safeWebUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const text = value.trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(text) && !/^https?:/i.test(text)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export const unitAddress = (unit) =>
  [
    unit?.address?.line1,
    unit?.address?.line2,
    unit?.address?.city,
    unit?.address?.state,
    unit?.address?.pincode,
  ]
    .filter(Boolean)
    .join(", ");
export const mapUrl = (unit) =>
  safeWebUrl(unit?.googleMapsUrl) || safeWebUrl(unit?.googleData?.mapsUrl);
export function filterUnits(units, query, type = "", city = "") {
  const needle = query.trim().toLocaleLowerCase();
  return units.filter(
    (unit) =>
      (!city ||
        String(unit.address?.city || "").toLocaleLowerCase() ===
          city.toLocaleLowerCase()) &&
      (!type || unit.type === type) &&
      (!needle ||
        [unit.name, unitAddress(unit), ...(unit.empanelledFor || [])]
          .join(" ")
          .toLocaleLowerCase()
          .includes(needle)),
  );
}
export function scrollToResults(ref) {
  ref.current?.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
  ref.current?.focus({ preventScroll: true });
}

export const MAX_ESTIMATE_QUANTITY = 999;
export const quantityOf = (item) =>
  Number.isInteger(item.quantity) &&
  item.quantity >= 1 &&
  item.quantity <= MAX_ESTIMATE_QUANTITY
    ? item.quantity
    : 1;
export const estimateQuantity = (items) =>
  items.reduce((sum, item) => sum + quantityOf(item), 0);
export const estimateTotal = (items) =>
  items.reduce(
    (sum, item) =>
      sum +
      (isNumericRate(item.amount) ? Number(item.amount) * quantityOf(item) : 0),
    0,
  );
export const estimateLabel = (item) =>
  [
    item.cghsCode,
    labelFor(TIERS, item.tier),
    labelFor(FACILITIES, item.facility),
    labelFor(WARDS, item.ward),
  ].join(" ");
