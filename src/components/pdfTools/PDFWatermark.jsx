import { PdfToolPanel, PdfField, PDF_INPUT } from "./workspace/PdfControls";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
export default function PDFWatermark() {
  const { config: c, update, busy } = usePdfTool("watermark");
  return (
    <PdfToolPanel
      tool="watermark"
      actionLabel="Apply watermark"
      canRun={!!c.text.trim()}
    >
      <PdfField
        label="Watermark text"
        help="Use Latin-script text supported by the existing PDF font."
      >
        <input
          aria-label="Watermark text"
          value={c.text}
          maxLength={120}
          disabled={busy}
          onChange={(e) => update({ text: e.target.value })}
          className={PDF_INPUT + " w-full"}
        />
      </PdfField>
      <div className="grid gap-2 sm:grid-cols-2">
        <PdfField label="Placement">
          <select
            aria-label="Watermark placement"
            value={c.placement}
            disabled={busy}
            onChange={(e) => update({ placement: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="diagonal">Diagonal center</option>
            <option value="center">Centered</option>
            <option value="top">Top center</option>
            <option value="bottom">Bottom center</option>
          </select>
        </PdfField>
        <PdfField label="Color">
          <select
            aria-label="Watermark color"
            value={c.color}
            disabled={busy}
            onChange={(e) => update({ color: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="gray">Gray</option>
            <option value="red">Red</option>
            <option value="blue">Blue</option>
          </select>
        </PdfField>
        <PdfField label="Text size (points)">
          <input
            aria-label="Watermark size"
            type="number"
            min={12}
            max={96}
            value={c.size}
            disabled={busy}
            onChange={(e) => update({ size: e.target.value })}
            className={PDF_INPUT + " w-full"}
          />
        </PdfField>
        <PdfField label="Opacity">
          <select
            aria-label="Watermark opacity"
            value={c.opacity}
            disabled={busy}
            onChange={(e) => update({ opacity: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="0.1">10% · faint</option>
            <option value="0.18">18% · light</option>
            <option value="0.3">30% · medium</option>
            <option value="0.5">50% · strong</option>
          </select>
        </PdfField>
      </div>
      <p className="text-xs leading-5 text-slate-500 md:text-sm">
        Text is fitted within the visible page. Existing text stays selectable.
        Apply the watermark, then open Preview result to inspect the actual
        output.
      </p>
    </PdfToolPanel>
  );
}
