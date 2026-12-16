import { loadPdfLibrary } from "../pdfTools/pdfPreviewService";
import {
  PDF_LIMITS,
  abortable,
  throwIfCancelled,
  inputError,
} from "../pdfTools/pdfRuntime";

// PDF.js parses/renders with its worker; one bounded canvas streams JPEGs to the assembly worker.
export async function streamRasterPages({
  file,
  count,
  signal,
  onPage,
  onProgress = () => {},
}) {
  throwIfCancelled(signal);
  const lib = await loadPdfLibrary();
  throwIfCancelled(signal);
  const url = URL.createObjectURL(file),
    task = lib.getDocument({ url }),
    canvas = document.createElement("canvas");
  let rendering = null;
  const abort = () => {
    rendering?.cancel();
    task.destroy().catch(() => {});
  };
  signal?.addEventListener("abort", abort, { once: true });
  try {
    const pdf = await abortable(task.promise, signal);
    if (pdf.numPages !== count) throw new Error("The page count changed.");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context)
      throw inputError("Image compression is not available in this browser.");
    for (let index = 0; index < count; index++) {
      throwIfCancelled(signal);
      const page = await abortable(pdf.getPage(index + 1), signal),
        viewport = page.getViewport({ scale: 120 / 72, rotation: 0 });
      const width = Math.ceil(viewport.width),
        height = Math.ceil(viewport.height);
      if (
        width * height > PDF_LIMITS.renderPixels ||
        width > 8192 ||
        height > 8192
      )
        throw inputError(
          "A page is too large for image compression on this device. Use Preserve text or split the document.",
        );
      canvas.width = width;
      canvas.height = height;
      onProgress({
        stage: "Creating image copy · page " + (index + 1) + " of " + count,
        percent: 10 + Math.round((index / count) * 85),
      });
      rendering = page.render({
        canvasContext: context,
        viewport,
        background: "rgb(255,255,255)",
      });
      await abortable(rendering.promise, signal);
      rendering = null;
      const blob = await abortable(
        new Promise((resolve, reject) =>
          canvas.toBlob(
            (value) =>
              value
                ? resolve(value)
                : reject(new Error("Image conversion failed.")),
            "image/jpeg",
            0.55,
          ),
        ),
        signal,
      );
      const bytes = new Uint8Array(await abortable(blob.arrayBuffer(), signal));
      const result = await onPage(index, bytes);
      page.cleanup();
      if (result.stop) break;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  } finally {
    signal?.removeEventListener("abort", abort);
    rendering?.cancel();
    canvas.width = 1;
    canvas.height = 1;
    URL.revokeObjectURL(url);
    const cleanup = task.destroy().catch(() => {});
    if (!signal?.aborted) await cleanup;
  }
}
