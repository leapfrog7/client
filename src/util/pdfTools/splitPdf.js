import { PDFDocument } from "pdf-lib";
import { inputError, throwIfCancelled } from "./pdfRuntime.js";

import { parsePageRanges, validatePageCount } from "./pdfRuntime.js";
export { parsePageRanges } from "./pdfRuntime.js";

async function subset(source, indices, signal) {
  throwIfCancelled(signal);
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(source, indices);
  pages.forEach((page) => doc.addPage(page));
  const bytes = await doc.save();
  throwIfCancelled(signal);
  return bytes;
}
export async function splitPdfRanges({
  inputBytes,
  range,
  signal,
  onProgress,
}) {
  const source = await PDFDocument.load(inputBytes, { updateMetadata: false });
  throwIfCancelled(signal);
  const segments = parsePageRanges(range, source.getPageCount()),
    parts = [];
  validatePageCount(
    segments.reduce((total, segment) => total + segment.indices.length, 0),
  );
  for (const segment of segments) {
    const bytes = await subset(source, segment.indices, signal);
    parts.push({
      bytes,
      label: segment.label,
      pageNumbers: segment.indices.map((i) => i + 1),
    });
    onProgress?.(parts.length, segments.length);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throwIfCancelled(signal);
  return parts;
}
export async function splitPdfBySize({
  inputBytes,
  maxBytes,
  signal,
  onProgress,
}) {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1)
    throw inputError("Enter a positive maximum part size.");
  const source = await PDFDocument.load(inputBytes, { updateMetadata: false }),
    total = source.getPageCount();
  if (!total) throw inputError("This PDF contains no pages.");
  validatePageCount(total);
  const parts = [];
  let start = 0;
  while (start < total) {
    throwIfCancelled(signal);
    const render = async (count) => {
      const indices = Array.from({ length: count }, (_, i) => start + i);
      return subset(source, indices, signal);
    };
    let count = 1,
      bytes = await render(1);
    if (bytes.byteLength > maxBytes) {
      parts.push({ bytes, pageNumbers: [start + 1], oversized: true });
      start++;
    } else {
      let bestCount = 1,
        bestBytes = bytes,
        high = null;
      while (count < total - start) {
        count = Math.min(total - start, count * 2);
        bytes = await render(count);
        if (bytes.byteLength <= maxBytes) {
          bestCount = count;
          bestBytes = bytes;
        } else {
          high = count;
          break;
        }
      }
      if (high !== null) {
        let low = bestCount + 1,
          upper = high - 1;
        while (low <= upper) {
          const mid = Math.floor((low + upper) / 2),
            candidate = await render(mid);
          if (candidate.byteLength <= maxBytes) {
            bestCount = mid;
            bestBytes = candidate;
            low = mid + 1;
          } else upper = mid - 1;
        }
      }
      parts.push({
        bytes: bestBytes,
        pageNumbers: Array.from({ length: bestCount }, (_, i) => start + i + 1),
        oversized: false,
      });
      start += bestCount;
    }
    onProgress?.(start, total);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throwIfCancelled(signal);
  const actual = parts.flatMap((part) => part.pageNumbers);
  if (
    actual.length !== total ||
    actual.some((page, index) => page !== index + 1)
  ) {
    throw new Error(
      "The split could not preserve every page. Original file kept unchanged.",
    );
  }
  return parts;
}
