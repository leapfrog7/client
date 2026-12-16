import { PDFName, PDFNumber } from "pdf-lib";
import { inputError } from "../pdfRuntime.js";
export function pageGeometry(page) {
  const media = page.getMediaBox(),
    crop = page.getCropBox(),
    left = Math.max(media.x, crop.x),
    bottom = Math.max(media.y, crop.y),
    right = Math.min(media.x + media.width, crop.x + crop.width),
    top = Math.min(media.y + media.height, crop.y + crop.height);
  if (right <= left || top <= bottom)
    throw inputError("One page has an invalid visible area.");
  const boxes = {};
  for (const [key, getter] of [
    ["BleedBox", "getBleedBox"],
    ["TrimBox", "getTrimBox"],
    ["ArtBox", "getArtBox"],
  ])
    if (page.node.has(PDFName.of(key))) boxes[key] = page[getter]();
  return {
    media,
    crop,
    rotation: page.getRotation().angle,
    unit:
      page.node.lookupMaybe(PDFName.of("UserUnit"), PDFNumber)?.asNumber() || 1,
    view: [left, bottom, right, top],
    boxes,
  };
}
