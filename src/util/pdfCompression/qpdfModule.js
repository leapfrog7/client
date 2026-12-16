// src/utils/pdfCompression/qpdfModule.js
import createQpdfModule from "@neslinesli93/qpdf-wasm";

let qpdfInstancePromise = null;

export async function getQpdfModule() {
  if (!qpdfInstancePromise) {
    qpdfInstancePromise = createQpdfModule({
      locateFile: () =>
        import.meta.env.BASE_URL +
        "wasm/qpdf.wasm?v=" +
        import.meta.env.PDF_WASM_REVISION,
      noInitialRun: true,
      print: () => {},
      printErr: () => {},
    }).catch((error) => {
      qpdfInstancePromise = null;
      throw error;
    });
  }

  return qpdfInstancePromise;
}
