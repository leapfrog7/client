import { pdfError } from "../pdfRuntime.js";
let session = null;
self.onmessage = async (event) => {
  const { id, command, payload } = event.data;
  const progress = (value) => self.postMessage({ id, type: "progress", value });
  try {
    const operations = await import("./pdfOperations.js");
    let result;
    if (command === "submission") {
      const { prepareSubmission } = await import("./submissionOperations.js");
      result = await prepareSubmission(payload, progress);
    } else if (command === "imageStart") {
      session = await operations.startImageExport(payload);
      result = {
        pages: session.pages,
        dpi: session.dpi,
        format: session.format,
        quality: session.quality,
      };
    } else if (command === "imagePage")
      result = operations.collectImagePage(session, payload);
    else if (command === "imageFinish")
      result = operations.finishImageExport(session);
    else if (command === "archive")
      result = await operations.archiveFiles(payload, progress);
    else if (command === "inspect")
      result = await operations.inspectFiles(payload, progress);
    else if (command === "process")
      result = await operations.processPdf(payload.tool, payload, progress);
    else if (command === "compressStart") {
      session = await operations.startCompression(payload, progress);
      result = {
        needsRaster: !!session.needsRaster,
        count: session.input.count,
        geometries: session.geometries,
      };
    } else if (command === "rasterPage")
      result = await operations.appendRasterPage(session, payload);
    else if (command === "compressFinish")
      result = await operations.finishCompression(session);
    else throw new Error("Unknown document operation.");
    const transfer =
      result.files?.filter((f) => f.bytes).map((f) => f.bytes.buffer) || [];
    self.postMessage({ id, type: "result", result }, transfer);
  } catch (error) {
    self.postMessage({
      id,
      type: "error",
      error: {
        message: pdfError(
          error,
          "This operation could not finish. Your source files are unchanged.",
        ),
        code: error?.code || "PDF_OPERATION_FAILED",
      },
    });
  }
};
