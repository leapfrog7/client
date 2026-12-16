import { inputError, parsePageRanges, PDF_LIMITS } from "./pdfRuntime.js";
export function exportPages(range, count) {
  return range?.trim()
    ? [...new Set(parsePageRanges(range, count).flatMap((r) => r.indices))]
    : Array.from({ length: count }, (_, i) => i);
}
export function organizerPages(config, document) {
  return (
    config.pages ??
    Array.from({ length: document.count }, (_, i) => ({
      id: document.id + "-" + i,
      page: i,
      rotation: 0,
    }))
  );
}
export function validatePagePlan(pages, count) {
  if (!Array.isArray(pages) || !pages.length || pages.length > PDF_LIMITS.pages)
    throw inputError("Keep between 1 and 1,000 pages in the document.");
  for (const item of pages)
    if (
      (item.page !== null &&
        (!Number.isSafeInteger(item.page) ||
          item.page < 0 ||
          item.page >= count)) ||
      !Number.isInteger(item.rotation) ||
      item.rotation % 90 !== 0
    )
      throw inputError(
        "The page arrangement is invalid. Re-select the source PDF and try again.",
      );
  return pages;
}
export function numberLabel(config, index, count) {
  const skip = config.skipCover ? 1 : 0;
  if (index < skip) return null;
  const value = Number(config.start) + index - skip,
    total = Number(config.start) + count - skip - 1;
  return (
    (config.label?.trim() ? config.label.trim() + " " : "") +
    value +
    (config.format === "total" ? " of " + total : "")
  );
}
export function displayPoint(geometry, x, y) {
  const [left, bottom, right, top] = geometry.view,
    rotation = ((geometry.rotation % 360) + 360) % 360;
  return rotation === 90
    ? { x: right - y, y: bottom + x }
    : rotation === 180
      ? { x: right - x, y: top - y }
      : rotation === 270
        ? { x: left + y, y: top - x }
        : { x: left + x, y: bottom + y };
}
export function resultKind(entry) {
  return (
    entry.kind || (entry.file?.type.startsWith("image/") ? "image" : "pdf")
  );
}
export function canTransfer(entry, tool) {
  return resultKind(entry) === "image"
    ? tool === "images"
    : resultKind(entry) === "pdf" && tool !== "images";
}
