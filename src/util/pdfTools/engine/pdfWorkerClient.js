import { inputError, throwIfCancelled } from "../pdfRuntime";
export function createPdfWorkerSession({ signal, onProgress = () => {} } = {}) {
  throwIfCancelled(signal);
  if (typeof Worker === "undefined")
    throw inputError(
      "This browser cannot run local PDF processing. Try an updated browser.",
    );
  const worker = new Worker(new URL("./pdfEngine.worker.js", import.meta.url), {
      type: "module",
    }),
    pending = new Map();
  let nextId = 0,
    closed = false;
  const close = (
    error = new DOMException("Processing cancelled.", "AbortError"),
  ) => {
    if (closed) return;
    closed = true;
    worker.terminate();
    signal?.removeEventListener("abort", abort);
    for (const entry of pending.values()) {
      clearTimeout(entry.timer);
      entry.reject(error);
    }
    pending.clear();
  };
  const abort = () => close();
  signal?.addEventListener("abort", abort, { once: true });
  worker.onerror = (event) => {
    event.preventDefault();
    close(
      inputError(
        "The document worker could not start or ran out of resources. Try again with fewer pages or smaller files.",
      ),
    );
  };
  worker.onmessage = (event) => {
    const message = event.data,
      entry = pending.get(message.id);
    if (!entry) return;
    if (message.type === "progress") {
      onProgress(message.value);
      return;
    }
    clearTimeout(entry.timer);
    pending.delete(message.id);
    if (message.type === "error")
      entry.reject(
        Object.assign(new Error(message.error.message), {
          code: message.error.code,
        }),
      );
    else entry.resolve(message.result);
  };
  return {
    request(command, payload, transfer = []) {
      throwIfCancelled(signal);
      if (closed)
        return Promise.reject(
          new DOMException("Processing cancelled.", "AbortError"),
        );
      const id = ++nextId;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(
          () =>
            close(
              inputError(
                "Processing took too long. Try fewer pages or smaller files.",
              ),
            ),
          300000,
        );
        pending.set(id, { resolve, reject, timer });
        try {
          worker.postMessage({ id, command, payload }, transfer);
        } catch (error) {
          clearTimeout(timer);
          pending.delete(id);
          reject(error);
        }
      });
    },
    close,
  };
}
export async function runDocumentJob(tool, payload, options = {}) {
  const session = createPdfWorkerSession(options);
  try {
    if (tool === "submit") return await session.request("submission", payload);
    if (tool === "archive") return await session.request("archive", payload);
    if (tool === "export") {
      const start = await session.request("imageStart", payload);
      const { streamImageExport } = await import("../imageExport");
      await streamImageExport({
        file: payload.files[0],
        ...start,
        signal: options.signal,
        onProgress: options.onProgress,
        onPage: (index, bytes) =>
          session.request("imagePage", { index, bytes }, [bytes.buffer]),
      });
      return await session.request("imageFinish", {});
    }
    if (tool !== "compress")
      return await session.request("process", { ...payload, tool });
    const start = await session.request("compressStart", payload);
    if (start.needsRaster) {
      const { streamRasterPages } =
        await import("../../pdfCompression/rasterCompress");
      await streamRasterPages({
        file: payload.files[0],
        count: start.count,
        signal: options.signal,
        onProgress: options.onProgress,
        onPage: async (index, bytes) =>
          session.request("rasterPage", { index, bytes }, [bytes.buffer]),
      });
    }
    return await session.request("compressFinish", {});
  } finally {
    session.close();
  }
}
export async function inspectDocuments(files, kind, options = {}) {
  const session = createPdfWorkerSession(options);
  try {
    return await session.request("inspect", { files, kind });
  } finally {
    session.close();
  }
}
