import {
  PdfToolPanel,
  PdfField,
  PdfSizeInput,
  PDF_INPUT,
} from "./workspace/PdfControls";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
export default function PDFSplitter() {
  const { config: c, update, busy } = usePdfTool("split");
  return (
    <PdfToolPanel
      tool="split"
      actionLabel={c.mode === "pages" ? "Extract Pages" : "Split by Size"}
      canRun={c.mode === "size" || !!c.range.trim()}
    >
      <fieldset
        disabled={busy}
        className="flex flex-wrap gap-3 text-sm md:text-base text-slate-600"
      >
        <legend className="sr-only">Split method</legend>
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            name="pdf-split-mode"
            value="pages"
            checked={c.mode === "pages"}
            onChange={() => update({ mode: "pages" })}
            className="accent-indigo-600"
          />
          Page ranges
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            name="pdf-split-mode"
            value="size"
            checked={c.mode === "size"}
            onChange={() => update({ mode: "size" })}
            className="accent-indigo-600"
          />
          File size
        </label>
      </fieldset>
      {c.mode === "pages" ? (
        <PdfField
          label="Page ranges"
          help="Each comma-separated range creates a separate PDF. Example: 1-3, 5, 7-9."
        >
          <input
            aria-label="Page ranges"
            placeholder="e.g. 1-3, 5, 7-9"
            maxLength={4096}
            value={c.range}
            disabled={busy}
            onChange={(e) => update({ range: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && c.range.trim())
                e.currentTarget
                  .closest("section")
                  .querySelector("[data-pdf-run]")
                  ?.click();
            }}
            className={PDF_INPUT + " w-full"}
          />
        </PdfField>
      ) : (
        <>
          <PdfSizeInput
            label="Maximum part size"
            value={c.size}
            unit={c.unit}
            onValue={(size) => update({ size })}
            onUnit={(unit) => update({ unit })}
            disabled={busy}
          />
          <p className="text-xs md:text-sm leading-5 text-slate-500">
            Enter your website’s upload limit, such as 2 MB. Any page larger
            than the limit is kept in its own file and flagged.
          </p>
        </>
      )}
    </PdfToolPanel>
  );
}
