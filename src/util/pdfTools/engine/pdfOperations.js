import { pageGeometry } from "./pdfGeometry.js";
import { numberLabel } from "../pdfPhase3.js";
export {
  startImageExport,
  collectImagePage,
  finishImageExport,
  archiveFiles,
} from "./phase3Operations.js";
import {
  PDFDocument,
  PDFName,
  PDFNumber,
  StandardFonts,
  rgb,
  degrees,
  pushGraphicsState,
  popGraphicsState,
  rectangle,
  clip,
  endPath,
  concatTransformationMatrix,
} from "pdf-lib";
import { readPdfFile } from "../pdfFiles.js";
import {
  PDF_LIMITS,
  inputError,
  validateFiles,
  validatePageCount,
  parseSizeBytes,
  baseName,
  numberPlacement,
} from "../pdfRuntime.js";
import { splitPdfRanges, splitPdfBySize } from "../splitPdf.js";
import { imageMetadata, imageOrientationMatrix } from "./imageMetadata.js";

export { pageGeometry } from "./pdfGeometry.js";
function resultFile(bytes, name, count, extra = {}) {
  return { bytes, name, count, ...extra };
}
function checkResults(files) {
  const size = files.reduce(
    (total, file) => total + (file.bytes?.byteLength || file.size || 0),
    0,
  );
  if (size > PDF_LIMITS.resultBytes)
    throw inputError(
      "The combined result exceeds 50 MB. Process fewer pages or images at a time.",
    );
  return files;
}
export async function inspectFiles({ files, kind }, progress = () => {}) {
  validateFiles(files);
  const metadata = [];
  for (let i = 0; i < files.length; i++) {
    if (kind === "image") {
      const bytes = await files[i].arrayBuffer();
      metadata.push({ kind: "image", ...imageMetadata(bytes) });
    } else {
      const next = await readPdfFile(files[i]);
      validatePageCount(next.count);
      metadata.push({ kind: "pdf", count: next.count });
    }
    progress({
      stage: "Reading file " + (i + 1) + " of " + files.length,
      percent: Math.round(((i + 1) / files.length) * 100),
    });
  }
  return { metadata };
}
async function output(doc, name, extra = {}) {
  const bytes = await doc.save();
  return checkResults([resultFile(bytes, name, doc.getPageCount(), extra)]);
}
function numeric(value, min, max, message) {
  const number = String(value).trim() ? Number(value) : NaN;
  if (!Number.isFinite(number) || number < min || number > max)
    throw inputError(message);
  return number;
}
export async function processPdf(
  tool,
  { files, options },
  progress = () => {},
) {
  validateFiles(files);
  const tick = (i, total, stage) =>
    progress({ percent: Math.round((i / total) * 100), stage });
  if (tool === "organize" || tool === "watermark") {
    const { processPhase3 } = await import("./phase3Operations.js");
    return processPhase3(tool, { files, options }, progress);
  }
  if (tool === "images") return buildImages(files, options, progress);
  const inputs = [];
  for (let i = 0; i < files.length; i++) {
    const next = await readPdfFile(files[i]);
    inputs.push(next);
  }
  validatePageCount(inputs.reduce((n, input) => n + input.count, 0));
  const first = inputs[0],
    name = baseName(first.file.name);
  if (tool === "split") {
    const parts =
      options.mode === "size"
        ? await splitPdfBySize({
            inputBytes: first.bytes,
            maxBytes: parseSizeBytes(options.size, options.unit),
            onProgress: (done, total) =>
              tick(done, total, "Splitting pages " + done + " of " + total),
          })
        : await splitPdfRanges({
            inputBytes: first.bytes,
            range: options.range,
            onProgress: (done, total) =>
              tick(done, total, "Extracting range " + done + " of " + total),
          });
    return {
      files: checkResults(
        parts.map((p, i) =>
          resultFile(
            p.bytes,
            name +
              "-" +
              (options.mode === "size" ? "part-" + (i + 1) : p.label) +
              ".pdf",
            p.pageNumbers.length,
            { oversized: !!p.oversized, pageNumbers: p.pageNumbers },
          ),
        ),
      ),
    };
  }
  if (tool === "merge") {
    const doc = await PDFDocument.create();
    for (let i = 0; i < inputs.length; i++) {
      const source = await PDFDocument.load(inputs[i].bytes, {
        updateMetadata: false,
      });
      const pages = await doc.copyPages(source, source.getPageIndices());
      pages.forEach((p) => doc.addPage(p));
      tick(
        i + 1,
        inputs.length,
        "Merging file " + (i + 1) + " of " + inputs.length,
      );
    }
    return { files: await output(doc, "merged.pdf") };
  }
  const doc = await PDFDocument.load(first.bytes, { updateMetadata: false });
  if (tool === "rotate") {
    let changed = false;
    doc.getPages().forEach((page, i) => {
      const delta =
        ((Number(options.bulk) || 0) + (Number(options.rotations?.[i]) || 0)) %
        360;
      if (delta % 90 !== 0)
        throw inputError("Choose rotations in steps of 90 degrees.");
      if (delta) {
        changed = true;
        page.setRotation(
          degrees((((page.getRotation().angle + delta) % 360) + 360) % 360),
        );
      }
    });
    if (!changed) throw inputError("Rotate at least one page before applying.");
    progress({ stage: "Saving rotated pages", percent: 90 });
    return { files: await output(doc, name + "-rotated.pdf") };
  }
  if (tool === "number") {
    const start = numeric(
      options.start,
      0,
      Number.MAX_SAFE_INTEGER,
      "Enter a valid non-negative starting number.",
    );
    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(start + first.count - 1)
    )
      throw inputError("Enter a whole starting number.");
    const fontSize = numeric(
      options.font,
      6,
      24,
      "Choose a font size from 6 to 24.",
    );
    const margin = numeric(
      options.margin,
      12,
      96,
      "Choose a margin from 12 to 96 PDF points.",
    );
    if (options.skipCover && first.count === 1)
      throw inputError(
        "This PDF contains only the cover page. Turn off Skip the first page.",
      );
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 0; i < first.count; i++) {
      const text = numberLabel(options, i, first.count);
      if (text === null) continue;
      let width;
      try {
        width = font.widthOfTextAtSize(text, fontSize);
      } catch {
        throw inputError(
          "This label contains characters the current PDF font cannot display. Use a Latin-script label or numbers only.",
        );
      }
      const page = doc.getPage(i),
        placement = numberPlacement(
          pageGeometry(page),
          width,
          fontSize,
          options.position,
          margin,
        );
      page.drawText(text, {
        x: placement.x,
        y: placement.y,
        rotate: degrees(placement.rotation),
        size: fontSize,
        font,
        color: rgb(0, 0, 0),
      });
      if (i % 20 === 0)
        tick(
          i + 1,
          first.count,
          "Numbering page " + (i + 1) + " of " + first.count,
        );
    }
    return { files: await output(doc, name + "-numbered.pdf") };
  }
  throw inputError("Choose a supported PDF tool.");
}
async function buildImages(files, options, progress) {
  const doc = await PDFDocument.create(),
    paper = options.paper === "Letter" ? [612, 792] : [595.28, 841.89],
    margin =
      (numeric(options.margin, 0, 100, "Enter a margin from 0 to 100 mm.") /
        25.4) *
      72;
  const color = /^#[\da-f]{6}$/i.test(options.background || "")
    ? options.background
    : "#ffffff";
  for (let i = 0; i < files.length; i++) {
    const bytes = await files[i].arrayBuffer(),
      meta = imageMetadata(bytes),
      image =
        meta.type === "image/png"
          ? await doc.embedPng(bytes)
          : await doc.embedJpg(bytes);
    const swapped = meta.orientation >= 5,
      iw = swapped ? meta.height : meta.width,
      ih = swapped ? meta.width : meta.height;
    const landscape =
      options.orientation === "landscape" ||
      (options.orientation === "auto" && iw > ih);
    const w = landscape ? paper[1] : paper[0],
      h = landscape ? paper[0] : paper[1],
      availableW = w - 2 * margin,
      availableH = h - 2 * margin;
    if (availableW <= 0 || availableH <= 0)
      throw inputError("The margins leave no room for an image.");
    const page = doc.addPage([w, h]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: w,
      height: h,
      color: rgb(
        parseInt(color.slice(1, 3), 16) / 255,
        parseInt(color.slice(3, 5), 16) / 255,
        parseInt(color.slice(5, 7), 16) / 255,
      ),
    });
    const fit = options.fit || "contain",
      scale =
        fit === "cover"
          ? Math.max(availableW / iw, availableH / ih)
          : Math.min(availableW / iw, availableH / ih);
    const drawW = fit === "stretch" ? availableW : iw * scale,
      drawH = fit === "stretch" ? availableH : ih * scale,
      x = margin + (availableW - drawW) / 2,
      y = margin + (availableH - drawH) / 2;
    const [a, b, c, d, e, f] = imageOrientationMatrix(
        meta.orientation,
        meta.width,
        meta.height,
      ),
      sx = drawW / iw,
      sy = drawH / ih;
    page.pushOperators(
      pushGraphicsState(),
      rectangle(margin, margin, availableW, availableH),
      clip(),
      endPath(),
      concatTransformationMatrix(
        a * sx,
        b * sy,
        c * sx,
        d * sy,
        e * sx + x,
        f * sy + y,
      ),
    );
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: meta.width,
      height: meta.height,
    });
    page.pushOperators(popGraphicsState());
    progress({
      stage: "Adding image " + (i + 1) + " of " + files.length,
      percent: Math.round(((i + 1) / files.length) * 100),
    });
  }
  return { files: await output(doc, "images.pdf") };
}
export async function startCompression(
  { files, options },
  progress = () => {},
) {
  const input = await readPdfFile(files[0]);
  validatePageCount(input.count);
  const original = new Uint8Array(input.bytes),
    target = options.useTarget
      ? parseSizeBytes(options.size, options.unit)
      : null;
  const source = await PDFDocument.load(input.bytes, { updateMetadata: false }),
    geometries = source.getPages().map(pageGeometry);
  const session = {
    input,
    options,
    target,
    geometries,
    best: { bytes: original, mode: "original", reason: "no-smaller-result" },
    raster: null,
    next: 0,
    jpegBytes: 0,
  };
  if (target && original.byteLength <= target) {
    session.best.reason = "already-within-target";
    return session;
  }
  progress({ stage: "Optimizing PDF structure", percent: null });
  try {
    const { qpdfOptimize } =
        await import("../../pdfCompression/qpdfOptimize.js"),
      bytes = await qpdfOptimize(input.bytes),
      verified = await PDFDocument.load(bytes, { updateMetadata: false });
    if (
      verified.getPageCount() !== input.count ||
      verified
        .getPages()
        .some(
          (page, i) =>
            JSON.stringify(pageGeometry(page)) !==
            JSON.stringify(geometries[i]),
        )
    )
      throw new Error("Optimized geometry changed.");
    if (bytes.byteLength < session.best.bytes.byteLength)
      session.best = { bytes, mode: "structural" };
  } catch (error) {
    if (!(options.mode === "image" && options.ack === true)) throw error;
  }
  session.needsRaster =
    options.mode === "image" &&
    options.ack === true &&
    !(target && session.best.bytes.byteLength <= target);
  if (session.needsRaster) {
    session.raster = await PDFDocument.create();
    progress({ stage: "Preparing image-only copy", percent: 10 });
  }
  return session;
}
export async function appendRasterPage(session, { index, bytes }) {
  if (
    !session?.raster ||
    index !== session.next ||
    index >= session.geometries.length
  )
    throw new Error("The image-copy page sequence changed.");
  session.jpegBytes += bytes.byteLength;
  if (session.jpegBytes >= session.best.bytes.byteLength) {
    session.raster = null;
    return { stop: true };
  }
  const box = session.geometries[index],
    page = session.raster.addPage([box.media.width, box.media.height]);
  page.setMediaBox(box.media.x, box.media.y, box.media.width, box.media.height);
  page.setCropBox(box.crop.x, box.crop.y, box.crop.width, box.crop.height);
  page.setRotation(degrees(box.rotation));
  if (box.unit !== 1)
    page.node.set(PDFName.of("UserUnit"), PDFNumber.of(box.unit));
  for (const [key, rect] of Object.entries(box.boxes)) {
    const setter = {
      BleedBox: "setBleedBox",
      TrimBox: "setTrimBox",
      ArtBox: "setArtBox",
    }[key];
    page[setter](rect.x, rect.y, rect.width, rect.height);
  }
  const image = await session.raster.embedJpg(bytes),
    [left, bottom, right, top] = box.view;
  page.drawImage(image, {
    x: left,
    y: bottom,
    width: right - left,
    height: top - bottom,
  });
  session.next++;
  return { stop: false };
}
export async function finishCompression(session) {
  if (session.raster) {
    if (session.next !== session.geometries.length)
      throw new Error("Not every page was added to the image copy.");
    const bytes = await session.raster.save();
    if (bytes.byteLength < session.best.bytes.byteLength)
      session.best = { bytes, mode: "raster" };
  }
  const best = session.best,
    targetMet = session.target ? best.bytes.byteLength <= session.target : null,
    name = baseName(session.input.file.name);
  const extra = {
    mode: best.mode,
    reason: best.reason,
    targetMet,
    targetBytes: session.target,
    originalBytes: session.input.file.size,
  };
  const file =
    best.mode === "original"
      ? {
          useInputIndex: 0,
          name: session.input.file.name,
          count: session.input.count,
          size: session.input.file.size,
          ...extra,
        }
      : resultFile(
          best.bytes,
          name +
            (best.mode === "raster" ? "-image-copy.pdf" : "-compressed.pdf"),
          session.input.count,
          extra,
        );
  return { files: checkResults([file]), ...extra };
}
