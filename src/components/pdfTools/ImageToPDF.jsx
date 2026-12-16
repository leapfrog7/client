import { PdfToolPanel, PdfField, PDF_INPUT } from "./workspace/PdfControls";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
export default function ImageToPDF() {
  const { config: c, update, busy } = usePdfTool("images");
  return (
    <PdfToolPanel tool="images" actionLabel="Create PDF">
      <div className="grid grid-cols-2 gap-2">
        <PdfField label="Page size">
          <select
            aria-label="Page size"
            value={c.paper}
            disabled={busy}
            onChange={(e) => update({ paper: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option>A4</option>
            <option>Letter</option>
          </select>
        </PdfField>
        <PdfField label="Orientation">
          <select
            aria-label="Orientation"
            value={c.orientation}
            disabled={busy}
            onChange={(e) => update({ orientation: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="auto">Automatic</option>
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </PdfField>
      </div>
      <details className="rounded-lg border border-slate-200 p-2.5">
        <summary className="cursor-pointer text-sm md:text-base text-slate-600">
          Fit, margins and background
        </summary>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <PdfField label="Image fit">
            <select
              aria-label="Image fit"
              value={c.fit}
              disabled={busy}
              onChange={(e) => update({ fit: e.target.value })}
              className={PDF_INPUT + " w-full"}
            >
              <option value="contain">Fit inside</option>
              <option value="cover">Fill and crop</option>
              <option value="stretch">Stretch</option>
            </select>
          </PdfField>
          <PdfField label="Margin (mm)">
            <input
              aria-label="Margin (mm)"
              type="number"
              min="0"
              max="100"
              value={c.margin}
              disabled={busy}
              onChange={(e) => update({ margin: e.target.value })}
              className={PDF_INPUT + " w-full"}
            />
          </PdfField>
          <PdfField label="Background">
            <input
              aria-label="Background"
              type="color"
              value={c.background}
              disabled={busy}
              onChange={(e) => update({ background: e.target.value })}
              className="h-9 w-full rounded-lg border border-slate-300 bg-white p-1"
            />
          </PdfField>
        </div>
      </details>
    </PdfToolPanel>
  );
}
