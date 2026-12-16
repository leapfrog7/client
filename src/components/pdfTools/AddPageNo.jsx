import { PdfToolPanel, PdfField, PDF_INPUT } from "./workspace/PdfControls";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
const positions = [
  ["bottom-right", "Bottom right"],
  ["bottom-center", "Bottom center"],
  ["bottom-left", "Bottom left"],
  ["top-right", "Top right"],
  ["top-center", "Top center"],
  ["top-left", "Top left"],
];
export default function AddPageNo() {
  const { config: c, update, busy } = usePdfTool("number");
  return (
    <PdfToolPanel tool="number" actionLabel="Add Page Numbers">
      <div className="grid grid-cols-2 gap-2">
        <PdfField label="Start numbering from">
          <input
            aria-label="Start numbering from"
            type="number"
            min="0"
            step="1"
            value={c.start}
            disabled={busy}
            onChange={(e) => update({ start: e.target.value })}
            className={PDF_INPUT + " w-full"}
          />
        </PdfField>
        <PdfField label="Position">
          <select
            aria-label="Page number position"
            value={c.position}
            disabled={busy}
            onChange={(e) => update({ position: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            {positions.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </PdfField>
      </div>
      <PdfField
        label="Label text (optional)"
        help="Leave blank for numbers only."
      >
        <input
          aria-label="Label text (optional)"
          value={c.label}
          maxLength="120"
          disabled={busy}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="Page"
          className={PDF_INPUT + " w-full"}
        />
      </PdfField>
      <PdfField
        label="Number format"
        help="For X of Y, Y is the final number in this sequence."
      >
        <select
          aria-label="Number format"
          value={c.format}
          disabled={busy}
          onChange={(e) => update({ format: e.target.value })}
          className={PDF_INPUT + " w-full"}
        >
          <option value="plain">Label + number</option>
          <option value="total">Label + X of Y</option>
        </select>
      </PdfField>
      <label className="flex items-start gap-2 text-sm text-slate-600 md:text-base">
        <input
          type="checkbox"
          checked={c.skipCover}
          disabled={busy}
          onChange={(e) => update({ skipCover: e.target.checked })}
          className="mt-1 accent-indigo-600"
        />
        Skip the first page (cover)
      </label>
      <details className="rounded-lg border border-slate-200 p-2.5">
        <summary className="cursor-pointer text-sm md:text-base text-slate-600">
          Font and margins
        </summary>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <PdfField label="Font size">
            <input
              aria-label="Font size"
              type="number"
              min="6"
              max="24"
              value={c.font}
              disabled={busy}
              onChange={(e) => update({ font: e.target.value })}
              className={PDF_INPUT + " w-full"}
            />
          </PdfField>
          <PdfField label="Margin (PDF points)">
            <input
              aria-label="Margin (PDF points)"
              type="number"
              min="12"
              max="96"
              value={c.margin}
              disabled={busy}
              onChange={(e) => update({ margin: e.target.value })}
              className={PDF_INPUT + " w-full"}
            />
          </PdfField>
        </div>
      </details>
    </PdfToolPanel>
  );
}
