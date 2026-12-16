import { loadPdfLibrary } from "./pdfPreviewService";
import {
  PDF_LIMITS,
  abortable,
  throwIfCancelled,
  inputError,
} from "./pdfRuntime";
export async function streamImageExport({
  file,
  pages,
  dpi,
  format,
  quality,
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
  let rendering;
  const abort = () => {
    rendering?.cancel();
    task.destroy().catch(() => {});
  };
  signal?.addEventListener("abort", abort, { once: true });
  try {
    const pdf = await abortable(task.promise, signal),
      context = canvas.getContext("2d", { alpha: false });
    if (!context)
      throw inputError("Image export is unavailable in this browser.");
    for (let i = 0; i < pages.length; i++) {
      throwIfCancelled(signal);
      const page = await abortable(pdf.getPage(pages[i] + 1), signal),
        viewport = page.getViewport({ scale: dpi / 72 });
      const width = Math.ceil(viewport.width),
        height = Math.ceil(viewport.height);
      if (
        width * height > PDF_LIMITS.renderPixels ||
        width > 8192 ||
        height > 8192
      )
        throw inputError(
          "A page is too large at this resolution. Choose 72 DPI or fewer pages.",
        );
      canvas.width = width;
      canvas.height = height;
      onProgress({
        stage:
          "Exporting page " +
          (pages[i] + 1) +
          " · " +
          (i + 1) +
          " of " +
          pages.length,
        percent: Math.round((i / pages.length) * 95),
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
                : reject(
                    inputError("This page could not be converted to an image."),
                  ),
            "image/" + format,
            quality,
          ),
        ),
        signal,
      );
      const bytes = new Uint8Array(await abortable(blob.arrayBuffer(), signal));
      await onPage(i, bytes);
      page.cleanup();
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
