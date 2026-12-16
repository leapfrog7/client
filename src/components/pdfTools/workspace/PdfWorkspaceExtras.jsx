import { canTransfer, resultKind } from "../../../util/pdfTools/pdfPhase3";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Download,
  Eye,
  ArrowRight,
  X,
  Trash2,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import { usePdfWorkspace } from "./pdfWorkspaceHooks";
import { TOOLS } from "./pdfWorkspaceState";
import { formatBytes } from "../../../util/pdfTools/pdfRuntime";
import PdfDownloadLink from "../PdfDownloadLink";
import PdfPreview from "./PdfPreview";
import { PDF_BUTTON, PDF_INPUT } from "./PdfControls";

export function PdfOtherJob() {
  const { state, activeTool, cancel } = usePdfWorkspace(),
    job = state.job;
  if (!job || job.tool === activeTool) return null;
  return (
    <div
      role="status"
      className="mb-3 flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 p-2.5 text-sm md:text-base text-indigo-800"
    >
      <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" />
      <p className="min-w-0 flex-1">
        {TOOLS.find((t) => t.id === job.tool)?.label}: {job.stage}
      </p>
      <button
        type="button"
        onClick={cancel}
        className="rounded-md border border-indigo-200 bg-white px-2 py-1.5 font-semibold"
      >
        Cancel
      </button>
    </div>
  );
}
export function PdfWorkspaceFiles() {
  const { state, busy, clear, removeDocument } = usePdfWorkspace(),
    [confirm, setConfirm] = useState(false),
    dialog = useRef(null);
  useEffect(() => {
    if (confirm && !dialog.current.open) dialog.current.showModal();
    if (!confirm && dialog.current.open) dialog.current.close();
  }, [confirm]);
  return (
    <>
      {state.documents.length > 0 && (
        <details className="mt-3 rounded-lg border border-slate-200 bg-slate-50/50 text-sm md:text-base">
          <summary className="cursor-pointer px-3 py-2.5 text-slate-600">
            Files in this tab{" "}
            <span className="font-semibold text-slate-800">
              ({state.documents.length})
            </span>
            <span className="ml-2 text-xs md:text-sm text-slate-400">
              Reuse across tools
            </span>
          </summary>
          <div className="space-y-1 border-t border-slate-200 p-2">
            {state.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex min-w-0 items-center gap-2 rounded-md bg-white px-2 py-1.5"
              >
                <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate font-medium text-slate-700"
                    title={doc.file.name}
                  >
                    {doc.file.name}
                  </p>
                  <p className="text-xs md:text-sm text-slate-400">
                    {formatBytes(doc.file.size)}
                    {doc.count ? " · " + doc.count + " pages" : ""}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={"Remove " + doc.file.name + " from workspace"}
                  onClick={() => removeDocument(doc.id)}
                  className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700 disabled:opacity-35"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirm(true)}
              className="mt-1 inline-flex items-center gap-1.5 rounded px-2 py-1.5 text-sm md:text-base text-red-700 disabled:opacity-35"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear workspace
            </button>
          </div>
        </details>
      )}
      <dialog
        ref={dialog}
        onCancel={() => setConfirm(false)}
        onClose={() => setConfirm(false)}
        aria-labelledby="pdf-clear-title"
        aria-describedby="pdf-clear-description"
        className="w-[calc(100%-2rem)] max-w-sm rounded-xl border-0 p-4 text-slate-800 shadow-xl backdrop:bg-slate-950/40"
      >
        <h2
          id="pdf-clear-title"
          className="!font-sans !text-lg md:!text-xl font-semibold"
        >
          Clear this workspace?
        </h2>
        <p
          id="pdf-clear-description"
          className="mt-2 text-sm leading-6 text-slate-500"
        >
          Selected files, settings and the current result will be removed from
          this tab. Files on your device stay unchanged.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirm(false)}
            className={PDF_BUTTON + " border border-slate-200"}
          >
            Keep workspace
          </button>
          <button
            type="button"
            onClick={() => {
              clear();
              setConfirm(false);
            }}
            className={PDF_BUTTON + " bg-red-600 text-white"}
          >
            Clear workspace
          </button>
        </div>
      </dialog>
    </>
  );
}
export function PdfResults() {
  const {
      state,
      activeTool,
      transfer,
      clearResult,
      selectTool,
      busy,
      archive,
      cancel,
    } = usePdfWorkspace(),
    result = state.result;
  const [page, setPage] = useState(1),
    [preview, setPreview] = useState(null),
    [previewPage, setPreviewPage] = useState(1),
    [target, setTarget] = useState("");
  useEffect(() => {
    setPage(1);
    setPreview(null);
    setPreviewPage(1);
    setTarget("");
  }, [result?.id]);
  const previewBox = useRef(null);
  useEffect(() => {
    if (preview) {
      previewBox.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      previewBox.current?.focus({ preventScroll: true });
    }
  }, [preview]);
  if (
    !result ||
    (result.tool === "submit" && state.tools.submit.step !== "review")
  )
    return null;
  const owner = TOOLS.find((t) => t.id === result.tool),
    size = result.files.reduce((n, f) => n + f.file.size, 0),
    count = result.files.reduce((n, f) => n + f.count, 0);
  if (activeTool !== result.tool)
    return (
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm md:text-base text-emerald-800">
        <span>
          {owner.label}: {result.files.length} file
          {result.files.length === 1 ? "" : "s"} ready
        </span>
        <button
          type="button"
          onClick={() => selectTool(result.tool)}
          className="rounded-md bg-white px-2 py-1.5 font-semibold"
        >
          View result
        </button>
      </div>
    );
  const maxPage = Math.ceil(result.files.length / 10),
    safePage = Math.min(page, maxPage),
    visible = result.files.slice((safePage - 1) * 10, safePage * 10);
  const packing = state.job?.kind === "archive";
  const oversized = result.files
    .filter((f) => f.oversized)
    .flatMap((f) => f.pageNumbers || []);
  const unmet = result.targetMet === false;
  return (
    <section
      aria-label="PDF result"
      className={
        "mt-4 rounded-xl border p-3 sm:p-4 " +
        (unmet
          ? "border-amber-200 bg-amber-50/30"
          : "border-emerald-200 bg-emerald-50/20")
      }
    >
      <div className="flex items-start gap-2">
        {unmet ? (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        )}
        <div className="min-w-0 flex-1">
          <h2 className="!font-sans !text-lg md:!text-xl font-semibold text-slate-900">
            {unmet
              ? "Files ready · size limit exceeded"
              : result.targetMet === true
                ? "Files ready · within your size limit"
                : result.files.length === 1
                  ? "Your file is ready"
                  : "Your files are ready"}
          </h2>
          <p className="mt-0.5 text-xs md:text-sm text-slate-500">
            {result.files.length} file{result.files.length === 1 ? "" : "s"} ·{" "}
            {count} pages · {formatBytes(size)} · {owner.label}
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={clearResult}
          aria-label="Clear PDF result"
          className="rounded p-1 text-slate-400 disabled:opacity-35"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {result.mode && (
        <p
          role="status"
          className="mt-2 text-sm md:text-base leading-5 text-slate-600"
        >
          {result.mode === "original"
            ? result.reason === "already-within-target"
              ? "Your original already meets the target. No conversion was needed."
              : "No smaller result was found. This is your unchanged original."
            : result.mode === "raster"
              ? "An image-only copy was created with your permission."
              : "Optimized while preserving text and page dimensions."}
          {result.originalBytes
            ? " Original: " + formatBytes(result.originalBytes) + "."
            : ""}
          {unmet ? " Try a larger target or split the PDF." : ""}
        </p>
      )}
      {oversized.length > 0 && (
        <p
          role="status"
          className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-sm md:text-base leading-5 text-amber-900"
        >
          These pages exceeded the limit even alone and were kept as individual
          files: {oversized.slice(0, 40).join(", ")}
          {oversized.length > 40
            ? " and " + (oversized.length - 40) + " more"
            : ""}
          .
        </p>
      )}
      {result.files.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {result.archive ? (
            <PdfDownloadLink
              blob={result.archive.file}
              name={result.archive.file.name}
              className={PDF_BUTTON + " bg-indigo-600 text-white"}
            >
              Download ZIP
            </PdfDownloadLink>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={archive}
              className={
                PDF_BUTTON +
                " border border-indigo-200 bg-white text-indigo-700"
              }
            >
              {packing ? "Creating ZIP…" : "Create ZIP"}
            </button>
          )}
          {packing && (
            <button
              type="button"
              onClick={cancel}
              className={PDF_BUTTON + " text-slate-600"}
            >
              Cancel ZIP
            </button>
          )}
          <span className="text-xs text-slate-500 md:text-sm">
            All {result.files.length} result files, including other result
            pages.
          </span>
        </div>
      )}
      {result.archiveError && (
        <p
          role="alert"
          className="mt-2 rounded-lg bg-amber-50 p-2.5 text-sm text-amber-900"
        >
          {result.archiveError}
        </p>
      )}
      <ul className="mt-3 space-y-2">
        {visible.map((entry, index) => (
          <li
            key={entry.file.name + "-" + index}
            className="min-w-0 rounded-lg border border-slate-200 bg-white p-2.5"
          >
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="break-all text-sm md:text-base font-semibold leading-5 text-slate-800">
                  {entry.file.name}
                </p>
                <p className="mt-0.5 text-xs md:text-sm text-slate-500">
                  {entry.count} pages · {formatBytes(entry.file.size)}
                  {entry.oversized ? " · Above chosen limit" : ""}
                </p>
              </div>
              <PdfDownloadLink
                blob={entry.file}
                name={entry.file.name}
                className={
                  PDF_BUTTON +
                  " shrink-0 " +
                  (unmet
                    ? "bg-amber-100 text-amber-900"
                    : "bg-indigo-600 text-white")
                }
              >
                <Download className="h-3.5 w-3.5" />
                {result.files.length === 1 && resultKind(entry) === "pdf"
                  ? "Download PDF"
                  : "Download"}
              </PdfDownloadLink>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setPreview(preview === entry ? null : entry);
                  setPreviewPage(1);
                }}
                className="inline-flex items-center gap-1 rounded px-1 py-1.5 text-sm md:text-base text-indigo-700 disabled:opacity-35"
              >
                <Eye className="h-3.5 w-3.5" />
                {preview === entry ? "Hide preview" : "Preview result"}
              </button>
              <div className="ml-auto flex min-w-0 flex-wrap items-center gap-1.5">
                <select
                  aria-label={"Use " + entry.file.name + " in another tool"}
                  disabled={busy}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className={PDF_INPUT + " max-w-[12rem] py-1.5"}
                >
                  <option value="">Use in another tool…</option>
                  {TOOLS.filter(
                    (t) => canTransfer(entry, t.id) && t.id !== result.tool,
                  ).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy || !target}
                  onClick={() => transfer(entry, target)}
                  aria-label={"Continue with " + entry.file.name}
                  className="rounded-lg border border-slate-200 p-2 text-indigo-700 disabled:opacity-35"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {maxPage > 1 && (
        <div className="mt-2 flex items-center justify-between text-sm md:text-base text-slate-500">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setPage(safePage - 1)}
            className="rounded border bg-white p-2 disabled:opacity-35"
            aria-label="Previous result files"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span>
            Files {(safePage - 1) * 10 + 1}–
            {Math.min(safePage * 10, result.files.length)} of{" "}
            {result.files.length}
          </span>
          <button
            type="button"
            disabled={safePage === maxPage}
            onClick={() => setPage(safePage + 1)}
            className="rounded border bg-white p-2 disabled:opacity-35"
            aria-label="Next result files"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
      {preview && (
        <div
          ref={previewBox}
          role="region"
          aria-label="Result preview"
          tabIndex={-1}
          className="mt-3 rounded-lg border border-slate-200 bg-white p-3 focus-visible:outline focus-visible:outline-indigo-500"
        >
          <p className="mb-2 break-all text-sm md:text-base font-medium text-slate-600">
            {preview.file.name}
          </p>
          <PdfPreview
            document={{
              id: "result",
              file: preview.file,
              kind: resultKind(preview),
              type: preview.mimeType || preview.file.type,
              width: preview.width,
              height: preview.height,
              count: preview.count,
            }}
            page={previewPage}
            onPage={setPreviewPage}
            paused={busy}
          />
        </div>
      )}
    </section>
  );
}
