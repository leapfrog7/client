import PdfPresets from "./PdfPresets";
import { supportsPreset } from "../../../util/pdfTools/pdfPresets";
import { useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  X,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Eye,
  LoaderCircle,
} from "lucide-react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { usePdfTool } from "./pdfWorkspaceHooks";
import { TOOLS } from "./pdfWorkspaceState";
import { formatBytes } from "../../../util/pdfTools/pdfRuntime";
import useFileDrop from "../../../assets/useFileDrop";
import PdfPreview from "./PdfPreview";

export const PDF_INPUT =
  "min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base leading-6 text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400";
export const PDF_BUTTON =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm md:text-base font-semibold leading-5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-40";
export function PdfField({ label, children, help }) {
  return (
    <label className="block min-w-0 text-sm md:text-base font-medium text-slate-600">
      <span className="mb-1 block">{label}</span>
      {children}
      {help && (
        <span className="mt-1 block text-xs md:text-sm font-normal leading-5 text-slate-500">
          {help}
        </span>
      )}
    </label>
  );
}
PdfField.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  help: PropTypes.node,
};
export function PdfSizeInput({
  label,
  value,
  unit,
  onValue,
  onUnit,
  disabled,
}) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_4.5rem] gap-2">
      <PdfField label={label}>
        <input
          aria-label={label}
          type="number"
          min="0.001"
          step="any"
          value={value}
          disabled={disabled}
          onChange={(e) => onValue(e.target.value)}
          className={PDF_INPUT + " w-full"}
        />
      </PdfField>
      <PdfField label="Unit">
        <select
          aria-label={label + " unit"}
          value={unit}
          disabled={disabled}
          onChange={(e) => onUnit(e.target.value)}
          className={PDF_INPUT + " w-full"}
        >
          <option>MB</option>
          <option>KB</option>
        </select>
      </PdfField>
    </div>
  );
}
PdfSizeInput.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  unit: PropTypes.string.isRequired,
  onValue: PropTypes.func.isRequired,
  onUnit: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

function FileRow({ entry, index, total, onMove, onRemove, busy, onPreview }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: entry.id, disabled: busy });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white p-2"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        disabled={busy}
        aria-label={"Drag " + entry.file.name}
        className="touch-none rounded p-1 text-slate-400 hover:bg-slate-100"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onPreview}
        aria-label={"Preview " + entry.file.name}
        className="shrink-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
      >
        <PdfPreview document={entry} thumbnail paused={busy} />
      </button>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 break-all text-sm md:text-base font-medium leading-5 text-slate-800">
          {index + 1}. {entry.file.name}
        </p>
        <p className="mt-0.5 text-xs md:text-sm text-slate-500">
          {entry.kind === "pdf" ? entry.count + " pages · " : ""}
          {formatBytes(entry.file.size)}
        </p>
        <div className="mt-1 flex gap-1">
          <button
            type="button"
            aria-label={"Move " + entry.file.name + " earlier"}
            disabled={busy || index === 0}
            onClick={() => onMove(index, index - 1)}
            className="rounded border border-slate-200 p-1.5 text-slate-500 disabled:opacity-30"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label={"Move " + entry.file.name + " later"}
            disabled={busy || index === total - 1}
            onClick={() => onMove(index, index + 1)}
            className="rounded border border-slate-200 p-1.5 text-slate-500 disabled:opacity-30"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <button
        type="button"
        aria-label={"Remove " + entry.file.name + " from this tool"}
        disabled={busy}
        onClick={onRemove}
        className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-700"
      >
        <X className="h-4 w-4" />
      </button>
    </li>
  );
}
FileRow.propTypes = {
  entry: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  onMove: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  busy: PropTypes.bool.isRequired,
  onPreview: PropTypes.func.isRequired,
};

export function PdfFiles({ tool, onPreview }) {
  const { state, config, documents, update, addFiles, busy } = usePdfTool(tool),
    multi = tool === "merge" || tool === "images" || tool === "submit",
    kind = tool === "images" ? "image" : "pdf";
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const pickerLabel = documents.length
    ? multi
      ? kind === "image"
        ? "Add images"
        : "Add PDFs"
      : "Replace PDF"
    : kind === "image"
      ? "Choose images"
      : multi
        ? "Choose PDFs"
        : "Choose a PDF";
  const resetDrag = () => {
    dragDepth.current = 0;
    setDragging(false);
  };
  const available = state.documents.filter(
    (doc) =>
      doc.kind === kind &&
      !documents.some((selected) => selected.id === doc.id),
  );
  const { handleDrop, handleDragOver } = useFileDrop((files) => {
    if (!busy) addFiles(tool, files);
  });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const move = (from, to) => {
    if (
      busy ||
      from < 0 ||
      to < 0 ||
      from >= documents.length ||
      to >= documents.length
    )
      return;
    update({ ids: arrayMove(config.ids, from, to) });
  };
  const chooseExisting = (e) => {
    const id = e.target.value;
    if (!id) return;
    if (multi) update({ ids: [...config.ids, id] });
    else update({ fileId: id });
  };
  return (
    <div className="space-y-2">
      {documents.length > 0 && !multi && (
        <div className="flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 p-2.5">
          <FileText className="h-5 w-5 shrink-0 text-indigo-600" />
          <div className="min-w-0 flex-1">
            <p className="break-all text-sm md:text-base font-semibold leading-5 text-slate-800">
              {documents[0].file.name}
            </p>
            <p className="mt-0.5 text-xs md:text-sm text-slate-500">
              {documents[0].count} pages · {formatBytes(documents[0].file.size)}
            </p>
          </div>
          <button
            type="button"
            aria-label="Clear selected PDF"
            disabled={busy}
            onClick={() => update({ fileId: null })}
            className="rounded p-1 text-slate-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <label
        data-pdf-dropzone
        data-drop-active={dragging && !busy}
        aria-disabled={busy}
        aria-busy={busy}
        onDragEnter={(event) => {
          if (
            !busy &&
            Array.from(event.dataTransfer?.types || []).includes("Files")
          ) {
            event.preventDefault();
            dragDepth.current += 1;
            setDragging(true);
          }
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragging(false);
        }}
        onDrop={(event) => {
          resetDrag();
          handleDrop(event);
        }}
        onDragOver={(event) => {
          handleDragOver(event);
          if (busy && event.dataTransfer)
            event.dataTransfer.dropEffect = "none";
        }}
        className={
          "group flex min-w-0 flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition-colors focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 " +
          (documents.length
            ? "min-h-24 gap-2 py-4 lg:min-h-28"
            : "min-h-48 gap-3 py-4 sm:min-h-60 sm:gap-4 sm:py-6 lg:min-h-72 lg:py-10") +
          (busy
            ? " cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
            : dragging
              ? " cursor-copy border-indigo-500 bg-indigo-100 ring-4 ring-indigo-100"
              : " cursor-pointer border-indigo-200 bg-indigo-50/40 hover:border-indigo-400 hover:bg-indigo-50")
        }
      >
        {!documents.length && (
          <>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100 sm:h-12 sm:w-12 lg:h-16 lg:w-16">
              {kind === "image" ? (
                <ImageIcon className="h-6 w-6 lg:h-8 lg:w-8" />
              ) : (
                <Upload className="h-6 w-6 lg:h-8 lg:w-8" />
              )}
            </span>
            <span className="text-base font-semibold leading-6 text-slate-800 sm:text-lg lg:text-xl">
              {dragging && !busy
                ? "Release to add your files"
                : kind === "image"
                  ? "Drop JPG or PNG images here"
                  : multi
                    ? "Drop your PDFs here"
                    : "Drop your PDF here"}
            </span>
          </>
        )}
        <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm group-hover:bg-indigo-700 md:text-base">
            <Upload className="h-4 w-4 shrink-0" />
            {busy ? "Processing files…" : pickerLabel}
          </span>
          <span className="text-sm text-slate-500 md:text-base">
            {documents.length
              ? dragging && !busy
                ? "Release to add your files"
                : "or drop files here"
              : "or browse your device"}
          </span>
        </span>
        <span
          id={"pdf-drop-info-" + tool}
          className="text-xs leading-5 text-slate-500 md:text-sm"
        >
          {kind === "image" ? "JPG and PNG" : "PDF files"} · Up to 50 MB per
          file
        </span>
        <input
          aria-label={kind === "image" ? "Add images" : "Add PDFs"}
          aria-describedby={"pdf-drop-info-" + tool}
          type="file"
          accept={
            kind === "image" ? "image/jpeg,image/png" : "application/pdf,.pdf"
          }
          multiple={multi}
          disabled={busy}
          onChange={(event) => {
            const files = Array.from(event.target.files || []);
            event.target.value = "";
            if (files.length) addFiles(tool, files);
          }}
          className="sr-only"
        />
      </label>
      {available.length > 0 && (
        <select
          aria-label="Choose a file already in this workspace"
          value=""
          disabled={busy}
          onChange={chooseExisting}
          className={PDF_INPUT + " w-full"}
        >
          <option value="">Use a file already in this tab…</option>
          {available.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.file.name}
            </option>
          ))}
        </select>
      )}
      {multi && documents.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={({ active, over }) => {
            if (over && active.id !== over.id)
              move(
                documents.findIndex((d) => d.id === active.id),
                documents.findIndex((d) => d.id === over.id),
              );
          }}
        >
          <SortableContext
            items={documents.map((d) => d.id)}
            strategy={verticalListSortingStrategy}
          >
            <ol className="max-h-[26rem] space-y-2 overflow-y-auto overscroll-contain p-0.5">
              {documents.map((doc, index) => (
                <FileRow
                  key={doc.id}
                  entry={doc}
                  index={index}
                  total={documents.length}
                  busy={busy}
                  onPreview={() => onPreview(doc.id)}
                  onMove={move}
                  onRemove={() =>
                    update({ ids: config.ids.filter((id) => id !== doc.id) })
                  }
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
PdfFiles.propTypes = {
  tool: PropTypes.string.isRequired,
  onPreview: PropTypes.func.isRequired,
};

export function PdfActionBar({ tool, label, canRun = true }) {
  const { state, run, busy, documents, cancel } = usePdfTool(tool),
    job = state.job,
    own = job?.tool === tool;
  return (
    <div className="sticky bottom-2 z-10 mt-4 rounded-xl border border-slate-200 bg-white/95 p-2 shadow-sm backdrop-blur-sm">
      {own ? (
        <div role="status" className="space-y-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <LoaderCircle className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
            <p className="min-w-0 flex-1 text-sm md:text-base text-slate-600">
              {job.stage}
            </p>
            <button
              type="button"
              onClick={cancel}
              className={PDF_BUTTON + " bg-slate-100 text-slate-700"}
            >
              Cancel
            </button>
          </div>
          <progress
            aria-label="PDF processing progress"
            max="100"
            value={job.percent ?? undefined}
            className="block h-1.5 w-full accent-indigo-600"
          />
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs md:text-sm text-slate-500">
            {busy
              ? "Finish or cancel the other job first."
              : documents.length
                ? "Your source files stay unchanged."
                : "Choose files to begin."}
          </p>
          <button
            data-pdf-run
            type="button"
            onClick={run}
            disabled={busy || !documents.length || !canRun}
            className={
              PDF_BUTTON + " bg-indigo-600 text-white hover:bg-indigo-700"
            }
          >
            {label}
          </button>
        </div>
      )}
    </div>
  );
}
PdfActionBar.propTypes = {
  tool: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  canRun: PropTypes.bool,
};

export function PdfToolPanel({ tool, children, actionLabel, canRun = true }) {
  const { config, documents, update, message, busy, state } = usePdfTool(tool),
    meta = TOOLS.find((t) => t.id === tool);
  const [previewId, setPreviewId] = useState(null);
  const entry = documents.find((d) => d.id === previewId) || documents[0],
    page = Math.min(config.page || 1, entry?.count || 1);
  const open =
    config.previewOpen ??
    (typeof window !== "undefined" &&
      window.matchMedia("(min-width:1024px)").matches);
  const preview = (id) => {
    setPreviewId(id);
    update({ previewOpen: true, page: 1 }, true);
  };
  const rotation =
    tool === "rotate"
      ? (Number(config.bulk) || 0) + (Number(config.rotations?.[page - 1]) || 0)
      : 0;
  return (
    <section
      aria-label={meta.label}
      className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4"
    >
      <div className="mb-3">
        <h2 className="!font-sans !text-lg md:!text-xl font-semibold text-slate-900">
          {meta.label}
        </h2>
        <p className="mt-0.5 text-sm md:text-base leading-5 text-slate-500">
          {meta.description}
        </p>
      </div>
      {message && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-sm md:text-base leading-5 text-red-800"
        >
          {message}
        </div>
      )}
      <div
        className={
          "grid min-w-0 items-start gap-4 " +
          (entry ? "lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]" : "")
        }
      >
        <div className="min-w-0">
          <PdfFiles tool={tool} onPreview={preview} />
          {entry && children && (
            <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
              {children}
            </div>
          )}
          {entry && supportsPreset(tool) && (
            <details className="mt-3 rounded-lg border border-slate-200 px-3">
              <summary className="min-h-11 cursor-pointer py-3 text-sm text-slate-600 md:text-base">
                Saved settings (optional)
              </summary>
              <PdfPresets key={tool} tool={tool} />
            </details>
          )}
          {(entry || state.job?.tool === tool) && (
            <PdfActionBar tool={tool} label={actionLabel} canRun={canRun} />
          )}
        </div>
        {entry && (
          <details
            data-pdf-preview
            open={!!entry && open}
            onToggle={(event) => {
              if (entry && event.currentTarget.open !== open)
                update({ previewOpen: event.currentTarget.open }, true);
            }}
            className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/40 p-2.5 lg:sticky lg:top-16"
          >
            <summary
              onClick={(event) => {
                if (!entry || busy) event.preventDefault();
              }}
              className={
                "flex cursor-pointer list-none items-center gap-2 text-sm md:text-base font-medium " +
                (entry ? "text-slate-700" : "text-slate-400")
              }
            >
              <Eye className="h-4 w-4" />
              {entry
                ? "Document preview"
                : "Preview appears after choosing files"}
              <span className="ml-auto text-xs md:text-sm font-normal">
                {open && entry ? "Hide" : "Show"}
              </span>
            </summary>
            {entry && open && (
              <div className="mt-2">
                <PdfPreview
                  document={entry}
                  page={page}
                  onPage={(n) => update({ page: n }, true)}
                  rotation={rotation}
                  overlay={tool === "number" ? config : undefined}
                  paused={!!state.job}
                />
                <p className="mt-2 text-xs md:text-sm leading-5 text-slate-400">
                  {tool === "number"
                    ? "Placement preview uses the actual page; final PDF font metrics may differ slightly."
                    : "Preview quality is reduced for speed; your source file stays unchanged."}
                </p>
              </div>
            )}
          </details>
        )}
      </div>
    </section>
  );
}
PdfToolPanel.propTypes = {
  tool: PropTypes.string.isRequired,
  children: PropTypes.node,
  actionLabel: PropTypes.string.isRequired,
  canRun: PropTypes.bool,
};
