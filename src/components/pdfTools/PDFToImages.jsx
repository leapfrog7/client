import { PdfToolPanel, PdfField, PDF_INPUT } from "./workspace/PdfControls";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
export default function PDFToImages() {
  const { config: c, update, busy } = usePdfTool("export");
  return (
    <PdfToolPanel tool="export" actionLabel="Export images">
      <PdfField
        label="Pages to export"
        help="Leave blank for all pages. Use ranges such as 1-3, 5. Each page is exported once, in your requested order."
      >
        <input
          aria-label="Pages to export"
          value={c.range}
          maxLength={4096}
          disabled={busy}
          onChange={(e) => update({ range: e.target.value })}
          placeholder="All pages"
          className={PDF_INPUT + " w-full"}
        />
      </PdfField>
      <div className="grid gap-2 sm:grid-cols-2">
        <PdfField label="Image format">
          <select
            aria-label="Image format"
            value={c.format}
            disabled={busy}
            onChange={(e) => update({ format: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="jpeg">JPG</option>
            <option value="png">PNG</option>
          </select>
        </PdfField>
        <PdfField label="Resolution">
          <select
            aria-label="Image resolution"
            value={c.dpi}
            disabled={busy}
            onChange={(e) => update({ dpi: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="72">72 DPI · smaller</option>
            <option value="120">120 DPI · balanced</option>
            <option value="150">150 DPI · sharper</option>
          </select>
        </PdfField>
      </div>
      {c.format === "jpeg" && (
        <PdfField label="JPG quality">
          <select
            aria-label="JPG quality"
            value={c.quality}
            disabled={busy}
            onChange={(e) => update({ quality: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="0.65">65% · smaller</option>
            <option value="0.85">85% · balanced</option>
            <option value="1">100% · highest</option>
          </select>
        </PdfField>
      )}
      <p className="text-xs leading-5 text-slate-500 md:text-sm">
        Exports the visible page with its rotation on a white background.
        Download images separately or choose Download ZIP from the result. Large
        pages may need a lower resolution.
      </p>
    </PdfToolPanel>
  );
}
