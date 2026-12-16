import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  abortable,
  throwIfCancelled,
  PDF_LIMITS,
  inputError,
} from "./pdfRuntime";
let libraryPromise = null,
  tail = Promise.resolve(),
  generation = 0,
  active = null,
  idleTimer = null;
const cache = new Map();
export async function loadPdfLibrary() {
  if (!libraryPromise)
    libraryPromise = import("pdfjs-dist/build/pdf.mjs")
      .then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = workerUrl;
        return lib;
      })
      .catch((error) => {
        libraryPromise = null;
        throw error;
      });
  return libraryPromise;
}
function destroyEntry(entry) {
  if (!entry) return Promise.resolve();
  URL.revokeObjectURL(entry.url);
  try {
    return entry.task.destroy().catch(() => {});
  } catch {
    return Promise.resolve();
  }
}
export function clearPdfPreviewCache() {
  generation++;
  active?.abort();
  active = null;
  clearTimeout(idleTimer);
  const entries = [...cache.values()];
  cache.clear();
  return Promise.allSettled(entries.map(destroyEntry));
}
async function getDocument(file, signal) {
  if (cache.has(file)) {
    const entry = cache.get(file);
    cache.delete(file);
    cache.set(file, entry);
    return abortable(entry.task.promise, signal);
  }
  while (cache.size >= 2) {
    const [key, entry] = cache.entries().next().value;
    cache.delete(key);
    await destroyEntry(entry);
  }
  const lib = await loadPdfLibrary();
  throwIfCancelled(signal);
  const url = URL.createObjectURL(file),
    task = lib.getDocument({ url });
  const entry = { url, task };
  cache.set(file, entry);
  try {
    return await abortable(task.promise, signal);
  } catch (error) {
    if (cache.get(file) === entry) cache.delete(file);
    destroyEntry(entry);
    throw error;
  }
}
export function renderPdfPreview({
  file,
  pageNumber = 1,
  canvas,
  width = 400,
  maxHeight = 420,
  rotationDelta = 0,
  signal,
}) {
  const stamp = generation;
  const run = async () => {
    if (stamp !== generation)
      throw new DOMException("Preview cancelled.", "AbortError");
    throwIfCancelled(signal);
    const controller = new AbortController();
    active = controller;
    const abort = () => controller.abort();
    signal?.addEventListener("abort", abort, { once: true });
    let renderTask = null;
    const stop = () => renderTask?.cancel();
    controller.signal.addEventListener("abort", stop, { once: true });
    try {
      const pdf = await getDocument(file, controller.signal),
        page = await abortable(
          pdf.getPage(Math.min(Math.max(1, pageNumber), pdf.numPages)),
          controller.signal,
        );
      const base = page.getViewport({
        scale: 1,
        rotation: (((page.rotate + rotationDelta) % 360) + 360) % 360,
      });
      const cssScale = Math.min(
        Math.max(80, width) / base.width,
        maxHeight / base.height,
      );
      const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
      const scale = Math.min(
        cssScale * dpr,
        Math.sqrt(PDF_LIMITS.previewPixels / (base.width * base.height)),
      );
      const viewport = page.getViewport({ scale, rotation: base.rotation });
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw inputError("Preview is unavailable in this browser.");
      renderTask = page.render({
        canvasContext: context,
        viewport,
        background: "rgb(255,255,255)",
      });
      await abortable(renderTask.promise, controller.signal);
      renderTask = null;
      throwIfCancelled(controller.signal);
      page.cleanup();
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => clearPdfPreviewCache(), 15000);
      return {
        pages: pdf.numPages,
        width: base.width,
        height: base.height,
        unit: page.userUnit || 1,
        scale,
        pixelWidth: viewport.width,
        pixelHeight: viewport.height,
      };
    } finally {
      signal?.removeEventListener("abort", abort);
      controller.signal.removeEventListener("abort", stop);
      renderTask?.cancel();
      if (active === controller) active = null;
    }
  };
  const result = tail.then(run);
  tail = result.catch(() => {});
  return abortable(result, signal);
}

export function renderImagePreview({
  file,
  type,
  canvas,
  width = 400,
  maxHeight = 420,
  signal,
}) {
  const stamp = generation;
  const run = async () => {
    if (stamp !== generation)
      throw new DOMException("Preview cancelled.", "AbortError");
    throwIfCancelled(signal);
    const controller = new AbortController();
    active = controller;
    const abort = () => controller.abort();
    signal?.addEventListener("abort", abort, { once: true });
    let decoding = null,
      bitmap = null,
      image = null,
      url = null;
    try {
      const blob = type ? new Blob([file], { type }) : file;
      if (typeof createImageBitmap === "function") {
        decoding = createImageBitmap(blob, {
          imageOrientation: "from-image",
        }).then((value) => {
          if (controller.signal.aborted) {
            value.close();
            throw new DOMException("Preview cancelled.", "AbortError");
          }
          bitmap = value;
          return value;
        });
        await abortable(decoding, controller.signal);
      } else {
        url = URL.createObjectURL(blob);
        image = new Image();
        const loading = new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = () =>
            reject(inputError("This image cannot be previewed."));
          image.src = url;
        });
        await abortable(loading, controller.signal);
      }
      throwIfCancelled(controller.signal);
      const source = bitmap || image,
        w = bitmap?.width || image.naturalWidth,
        h = bitmap?.height || image.naturalHeight;
      if (w * h > PDF_LIMITS.imagePixels)
        throw inputError("Resize this image before previewing.");
      const dpr = Math.min(globalThis.devicePixelRatio || 1, 2),
        scale = Math.min(Math.max(40, width) / w, maxHeight / h) * dpr;
      const bounded = Math.min(
        scale,
        Math.sqrt(PDF_LIMITS.previewPixels / (w * h)),
      );
      canvas.width = Math.max(1, Math.floor(w * bounded));
      canvas.height = Math.max(1, Math.floor(h * bounded));
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw inputError("Preview is unavailable in this browser.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      return { width: w, height: h, pages: 1 };
    } finally {
      signal?.removeEventListener("abort", abort);
      if (decoding) await decoding.catch(() => {});
      bitmap?.close();
      if (image) image.src = "";
      if (url) URL.revokeObjectURL(url);
      if (active === controller) active = null;
    }
  };
  const result = tail.then(run);
  tail = result.catch(() => {});
  return abortable(result, signal);
}
