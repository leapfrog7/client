import { useEffect, useRef } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
import {
  PdfFiles,
  PdfField,
  PdfSizeInput,
  PDF_INPUT,
  PDF_BUTTON,
} from "./workspace/PdfControls";
import PdfPageEditor from "./PdfPageEditor";
import PdfPreview from "./workspace/PdfPreview";
import PdfPresets from "./workspace/PdfPresets";
import { formatBytes } from "../../util/pdfTools/pdfRuntime";
import useFileDrop from "../../assets/useFileDrop";
const positions = [
  ["bottom-right", "Bottom right"],
  ["bottom-center", "Bottom center"],
  ["bottom-left", "Bottom left"],
  ["top-right", "Top right"],
  ["top-center", "Top center"],
  ["top-left", "Top left"],
];
export default function PDFSubmission() {
  const {
    config: c,
    documents,
    update,
    busy,
    state,
    message,
    prepareSubmission,
    run,
    cancel,
  } = usePdfTool("submit");
  useFileDrop(() => {});
  const job = state.job?.tool === "submit" ? state.job : null,
    step = job?.kind === "process" ? "prepare" : c.step;
  const ready =
      state.result?.tool === "submit" && state.result.revision === c.rev,
    checks = ready ? state.result.submission : null;
  const draft = c.draft,
    previewDoc =
      step === "files"
        ? documents.find((d) => d.id === c.filePreviewId)
        : draft;
  const stageHeading = useRef(null),
    stageTop = useRef(null),
    previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    const frame = requestAnimationFrame(() => {
      stageHeading.current?.focus({ preventScroll: true });
      stageTop.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);
  const go = (id) => {
    if (busy) return;
    if (id === "arrange" && !draft) {
      prepareSubmission();
      return;
    }
    update({ step: id }, true);
  };
  const primary = PDF_BUTTON + " bg-indigo-600 text-white hover:bg-indigo-700",
    secondary =
      PDF_BUTTON + " border border-slate-200 text-slate-700 hover:bg-slate-50";
  return (
    <section
      ref={stageTop}
      aria-label="Combine PDF tasks"
      className="scroll-mt-16 min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4"
    >
      <header>
        <h2 className="!font-sans !text-lg font-semibold text-slate-900 md:!text-xl">
          Combine PDF tasks
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-500 md:text-base">
          Need several changes? Combine, arrange and number your PDFs here.
          Download the results when ready; nothing is submitted to another
          website.
        </p>
      </header>
      <ol
        aria-label="PDF workflow steps"
        className="my-3 grid grid-cols-3 gap-2"
      >
        {[
          ["files", "Add files"],
          ["arrange", "Make changes"],
          ["review", "Download"],
        ].map(([id, label], index) => {
          const current = step === "files" ? 0 : step === "review" ? 2 : 1;
          const allowed =
            id === "files" ||
            (id === "arrange" && documents.length > 0) ||
            (id === "review" && ready);
          return (
            <li key={id} className="min-w-0">
              <button
                type="button"
                aria-label={"Step " + (index + 1) + ": " + label}
                aria-current={index === current ? "step" : undefined}
                disabled={busy || !allowed}
                onClick={() =>
                  go(id === "arrange" && c.preparedCount > 0 ? "options" : id)
                }
                className={
                  "min-h-11 w-full rounded-lg px-2 py-2 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 sm:text-sm " +
                  (index === current
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-50 text-slate-600 disabled:opacity-50")
                }
              >
                {index + 1}. {label}
              </button>
            </li>
          );
        })}
      </ol>
      <h3
        ref={stageHeading}
        tabIndex={-1}
        className="mb-3 scroll-mt-20 text-base font-semibold text-slate-800 focus:outline-none md:text-lg"
      >
        {step === "files"
          ? "Add files"
          : step === "arrange"
            ? "Arrange pages (optional)"
            : step === "options"
              ? "Choose optional changes"
              : step === "prepare"
                ? "Creating your files…"
                : "Review & download"}
      </h3>
      {message && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-800"
        >
          {message}
        </p>
      )}
      {job && (
        <div
          role="status"
          className="mb-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex min-w-0 items-center gap-2 text-sm text-indigo-900 md:text-base">
              <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" />
              {job.stage}
            </p>
            <button type="button" onClick={cancel} className={secondary}>
              Cancel preparation
            </button>
          </div>
          <progress
            aria-label="Submission preparation progress"
            max={100}
            value={job.percent ?? undefined}
            className="mt-2 block h-2 w-full accent-indigo-600"
          />
        </div>
      )}
      {step === "files" && (
        <div className="space-y-3">
          <PdfFiles
            tool="submit"
            onPreview={(id) => update({ filePreviewId: id }, true)}
          />
          {documents.length > 0 && (
            <p className="text-sm text-slate-600 md:text-base">
              {documents.length} PDF{documents.length === 1 ? "" : "s"} ·{" "}
              {documents.reduce((n, d) => n + d.count, 0)} source pages. Arrange
              files in the order they should be combined.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-5 text-slate-500 md:text-sm">
              Convert images with Image to PDF first. Originals stay unchanged.
            </p>
            <button
              type="button"
              disabled={busy || !documents.length}
              onClick={prepareSubmission}
              className={primary}
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      {step === "arrange" && draft && (
        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]">
          <div className="min-w-0 space-y-3">
            <p className="text-sm leading-6 text-slate-500 md:text-base">
              Arrange pages below, or continue to keep the source order. Changes
              are applied when you prepare the files.
            </p>
            <PdfPageEditor tool="submit" document={draft} />
            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => go("files")}
                className={secondary}
              >
                <ArrowLeft className="h-4 w-4" />
                Choose files
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => go("options")}
                className={primary}
              >
                Next: optional changes
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <aside
            data-pdf-preview
            className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 lg:sticky lg:top-20"
          >
            <h3 className="mb-2 text-sm font-medium text-slate-700 md:text-base">
              Source preview
            </h3>
            <PdfPreview
              document={draft}
              page={Math.min(c.page || 1, draft.count)}
              onPage={(page) => update({ page }, true)}
              paused={busy}
            />
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Preview a source page here. The prepared output will have its own
              preview.
            </p>
          </aside>
        </div>
      )}
      {step === "arrange" && !draft && (
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            Create the working copy from your selected files to edit pages.
          </p>
          <button
            type="button"
            disabled={busy || !documents.length}
            onClick={prepareSubmission}
            className={primary}
          >
            Load pages
          </button>
        </div>
      )}
      {step === "options" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-3">
            <label className="flex items-start gap-2 text-sm font-medium text-slate-800 md:text-base">
              <input
                type="checkbox"
                checked={c.numbering}
                disabled={busy}
                onChange={(e) => update({ numbering: e.target.checked })}
                className="mt-1 accent-indigo-600"
              />
              Add page numbers
            </label>
            {c.numbering && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <PdfField label="Starting number">
                  <input
                    aria-label="Starting number"
                    type="number"
                    min={0}
                    step={1}
                    value={c.start}
                    disabled={busy}
                    onChange={(e) => update({ start: e.target.value })}
                    className={PDF_INPUT + " w-full"}
                  />
                </PdfField>
                <PdfField label="Number label (optional)">
                  <input
                    aria-label="Number label (optional)"
                    value={c.label}
                    maxLength={120}
                    disabled={busy}
                    onChange={(e) => update({ label: e.target.value })}
                    className={PDF_INPUT + " w-full"}
                  />
                </PdfField>
                <PdfField label="Number format">
                  <select
                    aria-label="Submission number format"
                    value={c.format}
                    disabled={busy}
                    onChange={(e) => update({ format: e.target.value })}
                    className={PDF_INPUT + " w-full"}
                  >
                    <option value="total">Label + X of Y</option>
                    <option value="plain">Label + number</option>
                  </select>
                </PdfField>
                <PdfField label="Number position">
                  <select
                    aria-label="Submission number position"
                    value={c.position}
                    disabled={busy}
                    onChange={(e) => update({ position: e.target.value })}
                    className={PDF_INPUT + " w-full"}
                  >
                    {positions.map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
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
                <p className="text-xs leading-5 text-slate-500 md:text-sm">
                  Uses the existing Latin-script font. For X of Y, Y is the
                  final sequence number.
                </p>
              </div>
            )}
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 p-3">
            <label className="flex items-start gap-2 text-sm font-medium text-slate-800 md:text-base">
              <input
                type="checkbox"
                checked={c.optimize}
                disabled={busy}
                onChange={(e) => update({ optimize: e.target.checked })}
                className="mt-1 accent-indigo-600"
              />
              Reduce file size (keep searchable text)
            </label>
            <p className="text-xs leading-5 text-slate-500 md:text-sm">
              Keeps the original when no smaller copy is found. No image-only
              conversion is used.
            </p>
            <label className="flex items-start gap-2 text-sm font-medium text-slate-800 md:text-base">
              <input
                type="checkbox"
                checked={c.useLimit}
                disabled={busy}
                onChange={(e) => update({ useLimit: e.target.checked })}
                className="mt-1 accent-indigo-600"
              />
              Split files to an upload limit
            </label>
            {c.useLimit && (
              <PdfSizeInput
                label="Maximum PDF size"
                value={c.size}
                unit={c.unit}
                disabled={busy}
                onValue={(size) => update({ size })}
                onUnit={(unit) => update({ unit })}
              />
            )}
            <p className="text-xs leading-5 text-slate-500 md:text-sm">
              Enter your website’s upload limit, such as 2 MB. A page that
              exceeds the limit on its own is kept and flagged for review.
            </p>
          </div>
          <details className="rounded-lg border border-slate-200 px-3">
            <summary className="min-h-11 cursor-pointer py-3 text-sm text-slate-600">
              Saved settings (optional)
            </summary>
            <PdfPresets tool="submit" />
          </details>
          <div className="flex flex-wrap justify-between gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => go("arrange")}
              className={secondary}
            >
              <ArrowLeft className="h-4 w-4" />
              Edit pages
            </button>
            <button
              type="button"
              disabled={busy || !documents.length}
              onClick={run}
              className={primary}
            >
              Create PDF files
              <ArrowRight className="h-4 w-4" />
            </button>
            {ready && (
              <button
                type="button"
                disabled={busy}
                onClick={() => go("review")}
                className={secondary}
              >
                View checked files
              </button>
            )}
          </div>
          <p className="text-xs leading-5 text-slate-500 md:text-sm">
            Preparing again replaces the current download set and starts from
            your original selected sources.
          </p>
        </div>
      )}
      {step === "prepare" && (
        <p className="text-sm leading-6 text-slate-600 md:text-base">
          Keep this tab open. You can cancel while your originals and choices
          remain unchanged.
        </p>
      )}
      {step === "review" && checks && (
        <div className="space-y-3">
          <div
            className={
              "rounded-xl border p-3 " +
              (checks.targetMet === false
                ? "border-amber-200 bg-amber-50"
                : "border-emerald-200 bg-emerald-50")
            }
          >
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800">
              {checks.targetMet === false ? (
                <AlertTriangle className="h-5 w-5 text-amber-700" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              )}
              {checks.targetMet === false
                ? "Some files need attention"
                : "Your files are ready"}
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-4 md:text-base">
              <div>
                <dt className="text-slate-500">Source pages</dt>
                <dd className="font-semibold text-slate-800">
                  {checks.sourcePages}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Expected output</dt>
                <dd className="font-semibold text-slate-800">
                  {checks.expectedPages} pages
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Verified output</dt>
                <dd className="font-semibold text-slate-800">
                  {checks.actualPages} pages
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">File size limit</dt>
                <dd className="font-semibold text-slate-800">
                  {checks.limitBytes === null
                    ? "Not set"
                    : formatBytes(checks.limitBytes)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              {checks.targetMet === false
                ? checks.oversizedFiles +
                  " file(s) exceed your limit. Review the flagged output pages before uploading."
                : checks.limitBytes === null
                  ? "Page totals are verified. No destination size limit was selected."
                  : "Each PDF meets your chosen size limit and the page total is verified."}
            </p>
          </div>
          <details className="rounded-lg border border-slate-200 px-3">
            <summary className="min-h-11 cursor-pointer py-3 text-sm text-slate-600">
              Processing details
            </summary>
            <ul className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2 md:text-base">
              {checks.actions.map((action) => (
                <li
                  key={action.label}
                  className="rounded-lg bg-slate-50 px-3 py-2"
                >
                  <span className="font-medium text-slate-800">
                    {action.label}:
                  </span>{" "}
                  {action.status}
                </li>
              ))}
            </ul>
          </details>
          <p className="text-xs leading-5 text-slate-500 md:text-sm">
            Open the actual file previews below. ZIP is optional for downloading
            the set; check which file formats the destination accepts. These
            checks do not certify acceptance or PDF/A compliance.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => go("options")}
              className={secondary}
            >
              Edit options
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={prepareSubmission}
              className={secondary}
            >
              Edit pages and rebuild
            </button>
          </div>
        </div>
      )}
      {step === "review" && !checks && (
        <button
          type="button"
          disabled={busy}
          onClick={() => go("options")}
          className={primary}
        >
          Return to options
        </button>
      )}
      {step === "files" && previewDoc && (
        <div className="mt-3 rounded-lg border border-slate-200 p-3">
          <p className="mb-2 break-all text-sm font-medium text-slate-700">
            {previewDoc.file.name}
          </p>
          <PdfPreview document={previewDoc} paused={busy} />
        </div>
      )}
    </section>
  );
}
