import { runDocumentJob } from "../pdfTools/engine/pdfWorkerClient";
import { throwIfCancelled } from "../pdfTools/pdfRuntime";

// Compatibility wrapper for the former internal helper. The workspace uses the same worker client directly.
export async function smartCompressPdf({
  file,
  inputBytes,
  targetBytes = null,
  allowRaster = false,
  signal,
  cancelRef,
  onStageChange,
  onProgress,
}) {
  const controller = new AbortController(),
    abort = () => controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  const timer = cancelRef
    ? setInterval(() => {
        if (cancelRef.current?.cancel) controller.abort();
      }, 20)
    : null;
  try {
    throwIfCancelled(signal, cancelRef);
    const source =
      file ||
      new File([inputBytes], "document.pdf", { type: "application/pdf" });
    const result = await runDocumentJob(
      "compress",
      {
        files: [source],
        options: {
          useTarget: !!targetBytes,
          size: targetBytes ? targetBytes / (1024 * 1024) : 20,
          unit: "MB",
          mode: allowRaster ? "image" : "preserve",
          ack: allowRaster === true,
        },
      },
      {
        signal: controller.signal,
        onProgress: (value) => {
          onStageChange?.(value.stage);
          if (value.percent !== null) onProgress?.(value.percent, 100);
        },
      },
    );
    const first = result.files[0],
      bytes =
        first.useInputIndex === 0
          ? new Uint8Array(await source.arrayBuffer())
          : first.bytes;
    return { ...first, bytes };
  } finally {
    clearInterval(timer);
    signal?.removeEventListener("abort", abort);
  }
}
