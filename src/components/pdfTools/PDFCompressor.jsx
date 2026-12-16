import {
  PdfToolPanel,
  PdfField,
  PdfSizeInput,
  PDF_INPUT,
} from "./workspace/PdfControls";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
export default function PDFCompressor() {
  const { config: c, update, busy } = usePdfTool("compress");
  return (
    <PdfToolPanel
      tool="compress"
      actionLabel="Smart Compress"
      canRun={c.mode !== "image" || c.ack}
    >
      <PdfField label="Compression method">
        <select
          aria-label="Compression method"
          value={c.mode}
          disabled={busy}
          onChange={(e) => update({ mode: e.target.value, ack: false })}
          className={PDF_INPUT + " w-full"}
        >
          <option value="preserve">Preserve text and quality</option>
          <option value="image">Try a smaller image-only copy</option>
        </select>
      </PdfField>
      {c.mode === "image" && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-sm md:text-base leading-5 text-amber-900">
          <p>
            Image copies remove searchable text, links and fillable fields, and
            may reduce image quality. Keep your original.
          </p>
          <label className="mt-2 flex items-start gap-2">
            <input
              aria-label="I understand image-only compression"
              type="checkbox"
              checked={c.ack}
              disabled={busy}
              onChange={(e) => update({ ack: e.target.checked })}
              className="mt-1 accent-indigo-600"
            />
            <span>I understand and want to try an image-only copy.</span>
          </label>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm md:text-base text-slate-600">
        <input
          type="checkbox"
          checked={c.useTarget}
          disabled={busy}
          onChange={(e) => update({ useTarget: e.target.checked })}
          className="accent-indigo-600"
        />
        Try to fit within a target size
      </label>
      {c.useTarget && (
        <PdfSizeInput
          label="Target size"
          value={c.size}
          unit={c.unit}
          onValue={(size) => update({ size })}
          onUnit={(unit) => update({ unit })}
          disabled={busy}
        />
      )}
      <p className="text-xs md:text-sm leading-5 text-slate-500">
        Some PDFs are already compressed. Results vary; an already-fitting file
        is returned unchanged. If your upload limit cannot be met, try Split
        PDF.
      </p>
    </PdfToolPanel>
  );
}
