export function throwIfCancelled(signal, cancelRef) {
  if (signal?.aborted || cancelRef?.current?.cancel) {
    throw new DOMException("Processing cancelled.", "AbortError");
  }
}
export const isCancelled = (error) =>
  error?.name === "AbortError" || error?.message === "cancelled";
export function pdfError(error, fallback) {
  if (
    error?.name === "EncryptedPDFError" ||
    error?.constructor?.name === "EncryptedPDFError" ||
    /^Input document to .PDFDocument.load. is encrypted\./.test(
      error?.message || "",
    )
  )
    return "This PDF is password-protected. Open an authorized unprotected copy and try again.";
  if (error?.code === "INVALID_PDF") return error.message;
  if (error?.code === "INVALID_INPUT") return error.message;
  return fallback;
}
export function inputError(message) {
  return Object.assign(new Error(message), { code: "INVALID_INPUT" });
}

export function parseSizeBytes(value, unit = "MB") {
  const amount =
    typeof value === "string" && !value.trim() ? NaN : Number(value);
  const multiplier = unit === "KB" ? 1024 : unit === "MB" ? 1024 * 1024 : NaN;
  const bytes = Math.floor(amount * multiplier);
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isSafeInteger(bytes) ||
    bytes < 1
  ) {
    throw inputError("Enter a positive file size in KB or MB.");
  }
  return bytes;
}
export function imageType(bytes) {
  const b = new Uint8Array(bytes);
  if (
    b.length >= 8 &&
    [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => b[i] === v)
  )
    return "image/png";
  if (b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255)
    return "image/jpeg";
  throw inputError(
    "Choose a JPG, JPEG or PNG image. Other image formats are not supported yet.",
  );
}

export function abortable(promise, signal) {
  if (!signal) return promise;
  return new Promise((resolve, reject) => {
    const abort = () => {
      signal.removeEventListener("abort", abort);
      reject(new DOMException("Processing cancelled.", "AbortError"));
    };
    if (signal.aborted) {
      Promise.resolve(promise).catch(() => {});
      abort();
      return;
    }
    signal.addEventListener("abort", abort, { once: true });
    Promise.resolve(promise).then(
      (value) => {
        signal.removeEventListener("abort", abort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener("abort", abort);
        reject(error);
      },
    );
  });
}

export function parsePageRanges(input, total) {
  if (!Number.isSafeInteger(total) || total < 1)
    throw inputError("Choose a PDF with pages first.");
  const normalized = String(input ?? "")
    .replace(/[\u2012\u2013\u2014\u2212\uFE58\uFE63\uFF0D]/g, "-")
    .replace(/[;，、؛]/g, ",");
  if (!normalized.trim())
    throw inputError("Enter a page number or range, for example 1-3, 5.");
  if (normalized.length > 4096)
    throw inputError(
      "Use a shorter page-range expression (up to 4096 characters).",
    );
  let selected = 0;
  return normalized.split(",").map((raw) => {
    const part = raw.trim(),
      match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match)
      throw inputError(
        "Check the page ranges. Use whole page numbers, for example 1-3, 5.",
      );
    const start = Number(match[1]),
      end = match[2] ? Number(match[2]) : start;
    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start < 1 ||
      end < start ||
      end > total
    ) {
      throw inputError(
        "Each page range must be between 1 and " +
          total +
          ", with the first page no greater than the last.",
      );
    }
    selected += end - start + 1;
    if (selected > PDF_LIMITS.pages)
      throw inputError("Choose up to 1000 output pages per operation.");
    return {
      label: start === end ? String(start) : start + "-" + end,
      indices: Array.from({ length: end - start + 1 }, (_, i) => start + i - 1),
    };
  });
}

export const PDF_LIMITS = Object.freeze({
  fileBytes: 50 * 1024 * 1024,
  residentBytes: 100 * 1024 * 1024,
  resultBytes: 50 * 1024 * 1024,
  files: 30,
  pages: 1000,
  imagePixels: 32_000_000,
  renderPixels: 8_000_000,
  previewPixels: 2_000_000,
});
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let n = bytes,
    i = 0;
  while (n >= 1024 && i < 3) {
    n /= 1024;
    i++;
  }
  return n.toFixed(i ? (n >= 10 ? 1 : 2) : 0) + " " + units[i];
}
export const baseName = (name) =>
  String(name || "document").replace(/\.[^.]+$/, "") || "document";
export const makeId = (() => {
  let n = 0;
  return () => "pdf-" + Date.now().toString(36) + "-" + (++n).toString(36);
})();
export function validateFiles(files, resident = []) {
  if (!files.length) throw inputError("Choose at least one file.");
  if (files.length > PDF_LIMITS.files)
    throw inputError("Choose up to " + PDF_LIMITS.files + " files at a time.");
  for (const file of files)
    if (!file.size || file.size > PDF_LIMITS.fileBytes)
      throw inputError("Each file must be non-empty and no larger than 50 MB.");
  const unique = new Set([...resident, ...files]);
  if (
    [...unique].reduce((total, file) => total + file.size, 0) >
    PDF_LIMITS.residentBytes
  )
    throw inputError(
      "This workspace can hold up to 100 MB. Remove unused files or clear the workspace first.",
    );
}
export function validatePageCount(count) {
  if (!Number.isSafeInteger(count) || count < 1 || count > PDF_LIMITS.pages)
    throw inputError(
      "Choose up to " + PDF_LIMITS.pages + " pages per operation.",
    );
}
export function numberPlacement(box, textWidth, fontSize, position, margin) {
  const rotation = ((box.rotation % 360) + 360) % 360,
    crop = box.view
      ? {
          x: box.view[0],
          y: box.view[1],
          width: box.view[2] - box.view[0],
          height: box.view[3] - box.view[1],
        }
      : box.crop;
  const w = rotation % 180 ? crop.height : crop.width,
    h = rotation % 180 ? crop.width : crop.height;
  if (textWidth + 2 * margin > w || fontSize + 2 * margin > h)
    throw inputError("The label or margin does not fit every page.");
  const X = position.endsWith("center")
    ? (w - textWidth) / 2
    : position.endsWith("right")
      ? w - margin - textWidth
      : margin;
  const Y = position.startsWith("top") ? h - margin - fontSize : margin;
  if (rotation === 90)
    return { x: crop.x + crop.width - Y, y: crop.y + X, rotation };
  if (rotation === 180)
    return {
      x: crop.x + crop.width - X,
      y: crop.y + crop.height - Y,
      rotation,
    };
  if (rotation === 270)
    return { x: crop.x + Y, y: crop.y + crop.height - X, rotation };
  return { x: crop.x + X, y: crop.y + Y, rotation: 0 };
}
