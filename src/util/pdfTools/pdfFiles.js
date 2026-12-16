import { PDFDocument } from "pdf-lib";
import { inputError, throwIfCancelled } from "./pdfRuntime.js";
export * from "./pdfRuntime.js";

export async function readPdfFile(file, signal) {
  if (!file || !file.size)
    throw inputError("Choose a PDF that contains at least one page.");
  const bytes = await file.arrayBuffer();
  throwIfCancelled(signal);
  const head = String.fromCharCode(
    ...new Uint8Array(bytes, 0, Math.min(1024, bytes.byteLength)),
  );
  if (!/%PDF-\d\.\d/.test(head)) {
    throw Object.assign(
      new Error("This file is not a readable PDF. Choose a PDF document."),
      { code: "INVALID_PDF" },
    );
  }
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  throwIfCancelled(signal);
  const count = doc.getPageCount();
  if (!count) throw inputError("This PDF contains no pages.");
  return { file, bytes, count };
}
