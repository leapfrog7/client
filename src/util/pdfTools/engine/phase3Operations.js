import {
  PDFDocument,
  PDFName,
  PDFNumber,
  StandardFonts,
  degrees,
  rgb,
} from "pdf-lib";
import { readPdfFile } from "../pdfFiles.js";
import {
  PDF_LIMITS,
  inputError,
  baseName,
  validatePageCount,
  validateFiles,
  imageType,
} from "../pdfRuntime.js";
import { validatePagePlan, exportPages, displayPoint } from "../pdfPhase3.js";
import { pageGeometry } from "./pdfGeometry.js";
import { imageMetadata } from "./imageMetadata.js";
import { createZip } from "../zipStore.js";
const limit = (files) => {
  if (
    files.reduce((n, f) => n + f.bytes.byteLength, 0) > PDF_LIMITS.resultBytes
  )
    throw inputError(
      "The combined result exceeds 50 MB. Process fewer pages or smaller images.",
    );
  return files;
};
const value = (v, min, max, label) => {
  const n = String(v).trim() ? Number(v) : NaN;
  if (!Number.isFinite(n) || n < min || n > max) throw inputError(label);
  return n;
};
export async function processPhase3(
  tool,
  { files, options },
  progress = () => {},
) {
  validateFiles(files);
  const input = await readPdfFile(files[0]);
  validatePageCount(input.count);
  const source = await PDFDocument.load(input.bytes, { updateMetadata: false });
  let doc = source;
  if (tool === "organize") {
    const plan = validatePagePlan(
      options.pages ??
        source.getPageIndices().map((page) => ({ page, rotation: 0 })),
      input.count,
    );
    doc = await PDFDocument.create();
    const copied = await doc.copyPages(
      source,
      plan.filter((p) => p.page !== null).map((p) => p.page),
    );
    let index = 0;
    for (let i = 0; i < plan.length; i++) {
      const item = plan[i];
      let page;
      if (item.page !== null) {
        page = doc.addPage(copied[index++]);
      } else if (
        options.blankPaper === "A4" ||
        options.blankPaper === "Letter"
      ) {
        page = doc.addPage(
          options.blankPaper === "A4" ? [595.28, 841.89] : [612, 792],
        );
      } else {
        const g = pageGeometry(source.getPage(0));
        page = doc.addPage([g.media.width, g.media.height]);
        page.setMediaBox(g.media.x, g.media.y, g.media.width, g.media.height);
        page.setCropBox(g.crop.x, g.crop.y, g.crop.width, g.crop.height);
        page.setRotation(degrees(g.rotation));
        page.node.set(PDFName.of("UserUnit"), PDFNumber.of(g.unit));
        for (const [name, box] of Object.entries(g.boxes))
          page["set" + name](box.x, box.y, box.width, box.height);
      }
      page.setRotation(
        degrees(
          (((page.getRotation().angle + item.rotation) % 360) + 360) % 360,
        ),
      );
      if (i % 20 === 0)
        progress({
          stage: "Arranging page " + (i + 1) + " of " + plan.length,
          percent: Math.round((i / plan.length) * 90),
        });
    }
  } else {
    const text = String(options.text || "").trim();
    if (!text || text.length > 120)
      throw inputError("Enter watermark text of 1–120 characters.");
    const requested = value(
        options.size,
        12,
        96,
        "Choose a watermark size from 12 to 96 points.",
      ),
      opacity = value(
        options.opacity,
        0.05,
        0.6,
        "Choose an opacity from 5% to 60%.",
      ),
      font = await doc.embedFont(StandardFonts.HelveticaBold);
    let width;
    try {
      width = font.widthOfTextAtSize(text, 1);
    } catch {
      throw inputError(
        "Use Latin-script watermark text supported by the current PDF font.",
      );
    }
    const colors = {
      gray: rgb(0.35, 0.38, 0.42),
      red: rgb(0.72, 0.12, 0.12),
      blue: rgb(0.1, 0.25, 0.7),
    };
    if (
      !colors[options.color] ||
      !["diagonal", "center", "top", "bottom"].includes(options.placement)
    )
      throw inputError("Choose a supported watermark style.");
    for (let i = 0; i < source.getPageCount(); i++) {
      const page = doc.getPage(i),
        g = pageGeometry(page),
        rotated = Math.abs(g.rotation % 180) === 90,
        w = rotated ? g.view[3] - g.view[1] : g.view[2] - g.view[0],
        h = rotated ? g.view[2] - g.view[0] : g.view[3] - g.view[1];
      const angle = options.placement === "diagonal" ? 45 : 0,
        radians = (angle * Math.PI) / 180,
        cosine = Math.cos(radians),
        sine = Math.sin(radians),
        size = Math.min(
          requested,
          (w - 24) / (width * cosine + sine),
          (h - 24) / (width * sine + cosine),
        );
      if (size < 6)
        throw inputError("The watermark cannot fit a page. Use shorter text.");
      const tw = width * size,
        x = (w - (tw * cosine - size * sine)) / 2,
        y =
          options.placement === "top"
            ? h - 18 - size
            : options.placement === "bottom"
              ? 18
              : (h - (tw * sine + size * cosine)) / 2;
      const point = displayPoint(g, x, y);
      page.drawText(text, {
        ...point,
        size,
        font,
        opacity,
        color: colors[options.color],
        rotate: degrees(g.rotation + angle),
      });
      if (i % 20 === 0)
        progress({
          stage: "Stamping page " + (i + 1) + " of " + input.count,
          percent: Math.round((i / input.count) * 90),
        });
    }
  }
  return {
    files: limit([
      {
        bytes: await doc.save(),
        name:
          baseName(input.file.name) +
          (tool === "organize" ? "-organized.pdf" : "-watermarked.pdf"),
        count: doc.getPageCount(),
      },
    ]),
  };
}
export async function startImageExport({ files, options }) {
  validateFiles(files);
  const input = await readPdfFile(files[0]);
  validatePageCount(input.count);
  const pages = exportPages(options.range, input.count),
    dpi = Number(options.dpi),
    format = options.format;
  if (![72, 120, 150].includes(dpi) || !["png", "jpeg"].includes(format))
    throw inputError("Choose a supported image format and resolution.");
  const quality = value(
    options.quality,
    0.5,
    1,
    "Choose JPG quality from 50% to 100%.",
  );
  return { input, pages, dpi, format, quality, files: [], bytes: 0 };
}
export function collectImagePage(session, { index, bytes }) {
  if (
    !session ||
    index !== session.files.length ||
    index >= session.pages.length
  )
    throw inputError("Image export was interrupted. Please retry.");
  const type = imageType(bytes);
  if (type !== "image/" + session.format)
    throw inputError("The browser returned an unsupported image format.");
  const meta = imageMetadata(bytes);
  session.bytes += bytes.byteLength;
  if (session.bytes > PDF_LIMITS.resultBytes)
    throw inputError(
      "Images would exceed 50 MB. Use fewer pages, 72 DPI or JPG.",
    );
  session.files.push({
    bytes,
    name:
      baseName(session.input.file.name) +
      "-page-" +
      String(session.pages[index] + 1).padStart(4, "0") +
      (session.format === "png" ? ".png" : ".jpg"),
    count: 1,
    kind: "image",
    mimeType: type,
    type,
    width: meta.width,
    height: meta.height,
  });
  return { stop: false };
}
export function finishImageExport(session) {
  if (!session || session.files.length !== session.pages.length)
    throw inputError("Not every selected page was exported. Please retry.");
  return { files: limit(session.files) };
}
export async function archiveFiles({ files }, progress = () => {}) {
  if (
    !files.length ||
    files.length > 1000 ||
    files.reduce((n, f) => n + f.size, 0) > PDF_LIMITS.resultBytes
  )
    throw inputError(
      "Choose up to 1,000 result files totaling less than 50 MB.",
    );
  const entries = [];
  for (let i = 0; i < files.length; i++) {
    entries.push({
      name: files[i].name,
      bytes: new Uint8Array(await files[i].arrayBuffer()),
    });
    progress({
      stage: "Packing file " + (i + 1) + " of " + files.length,
      percent: Math.round((i / files.length) * 90),
    });
  }
  return {
    files: [
      {
        bytes: createZip(entries),
        name: "undersigned-results.zip",
        mimeType: "application/zip",
        kind: "archive",
        count: 0,
      },
    ],
  };
}
