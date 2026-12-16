import PropTypes from "prop-types";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  FilePlus2,
  Undo2,
} from "lucide-react";
import { PdfField, PDF_INPUT, PDF_BUTTON } from "./workspace/PdfControls";
import PdfPreview from "./workspace/PdfPreview";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
import { organizerPages } from "../../util/pdfTools/pdfPhase3";
import { makeId } from "../../util/pdfTools/pdfRuntime";
export default function PdfPageEditor({
  tool = "organize",
  document: supplied,
}) {
  const { config: c, documents, update, busy, error } = usePdfTool(tool),
    doc = supplied || documents[0],
    pages = doc ? organizerPages(c, doc) : [],
    selected = new Set(c.selected),
    [position, setPosition] = useState("1");
  const total = Math.max(1, Math.ceil(pages.length / 12)),
    gridPage = Math.min(c.gridPage || 1, total),
    history = c.history || [];
  const edit = (next) => {
    if (!next.length || next.length > 1000) {
      error(tool, "Keep between 1 and 1,000 pages in the document.");
      return;
    }
    update({
      pages: next,
      selected: [],
      history: [...history, pages].slice(-10),
      gridPage: Math.min(gridPage, Math.ceil(next.length / 12)),
    });
  };
  const move = (from, to) => {
    if (to < 0 || to >= pages.length) return;
    const next = [...pages],
      item = next.splice(from, 1)[0];
    next.splice(to, 0, item);
    edit(next);
  };
  const insert = () => {
    const at = pages.findIndex((p) => selected.has(p.id)),
      next = [...pages];
    next.splice(at < 0 ? pages.length : at + 1, 0, {
      id: makeId(),
      page: null,
      rotation: 0,
    });
    edit(next);
  };
  const preview = (event, item) => {
    const panel = event.currentTarget
      .closest("section")
      ?.querySelector("[data-pdf-preview]");
    update({ page: item.page + 1, previewOpen: true }, true);
    requestAnimationFrame(() => {
      if (panel?.isConnected)
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 md:text-base">
        <span className="font-semibold text-slate-800">
          {pages.length} pages
        </span>
        <span>· {selected.size} selected</span>
        <button
          type="button"
          disabled={busy}
          onClick={() => update({ selected: pages.map((p) => p.id) }, true)}
          className="rounded px-2 py-1 text-indigo-700 disabled:opacity-40"
        >
          Select all
        </button>
        <button
          type="button"
          disabled={busy || !selected.size}
          onClick={() => update({ selected: [] }, true)}
          className="rounded px-2 py-1 text-slate-600 disabled:opacity-40"
        >
          Clear selection
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || !selected.size}
          onClick={() => edit(pages.filter((p) => !selected.has(p.id)))}
          className={PDF_BUTTON + " border border-red-200 text-red-700"}
        >
          Remove selected
        </button>
        <button
          type="button"
          disabled={busy || !selected.size}
          onClick={() => edit(pages.filter((p) => selected.has(p.id)))}
          className={PDF_BUTTON + " border border-indigo-200 text-indigo-700"}
        >
          Keep selected only
        </button>
        <button
          type="button"
          disabled={busy || !selected.size}
          onClick={() =>
            edit(
              pages.map((p) =>
                selected.has(p.id)
                  ? { ...p, rotation: (p.rotation + 90) % 360 }
                  : p,
              ),
            )
          }
          className={PDF_BUTTON + " border border-slate-200 text-slate-700"}
        >
          Rotate selected
        </button>
        <button
          type="button"
          disabled={busy || !history.length}
          onClick={() =>
            update({
              pages: history.at(-1),
              history: history.slice(0, -1),
              selected: [],
            })
          }
          className={PDF_BUTTON + " border border-slate-200 text-slate-700"}
        >
          <Undo2 className="h-4 w-4" />
          Undo edit
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <PdfField label="Blank page size">
          <select
            aria-label="Blank page size"
            value={c.blankPaper}
            disabled={busy}
            onChange={(e) => update({ blankPaper: e.target.value })}
            className={PDF_INPUT + " w-full"}
          >
            <option value="match">Match first source page</option>
            <option value="A4">A4</option>
            <option value="Letter">Letter</option>
          </select>
        </PdfField>
        <div className="flex items-end">
          <button
            type="button"
            disabled={busy || pages.length >= 1000}
            onClick={insert}
            className={
              PDF_BUTTON + " w-full border border-slate-200 text-slate-700"
            }
          >
            <FilePlus2 className="h-4 w-4" />
            Insert blank page
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 text-sm text-slate-600 md:text-base">
          Move one selected page to position
          <input
            aria-label="Target page position"
            type="number"
            min={1}
            max={pages.length}
            value={position}
            disabled={busy || selected.size !== 1}
            onChange={(e) => setPosition(e.target.value)}
            className={PDF_INPUT + " mt-1 w-full"}
          />
        </label>
        <button
          type="button"
          disabled={busy || selected.size !== 1}
          onClick={() => {
            const n = Number(position);
            if (!Number.isInteger(n) || n < 1 || n > pages.length) {
              error(tool, "Enter a valid target page position.");
              return;
            }
            move(
              pages.findIndex((p) => selected.has(p.id)),
              n - 1,
            );
          }}
          className={PDF_BUTTON + " border border-slate-200 text-slate-700"}
        >
          Move selected
        </button>
      </div>
      <p className="text-xs leading-5 text-slate-500 md:text-sm">
        Page order below is the output order. Blank pages are inserted after the
        first selected page, or at the end. Keep selected only extracts those
        pages. Undo restores the last edit.
      </p>
      <ol
        aria-label="Page arrangement"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      >
        {pages.slice((gridPage - 1) * 12, gridPage * 12).map((item, offset) => {
          const index = (gridPage - 1) * 12 + offset;
          return (
            <li
              key={item.id}
              className={
                "min-w-0 rounded-lg border p-2 " +
                (selected.has(item.id)
                  ? "border-indigo-400 bg-indigo-50"
                  : "border-slate-200 bg-white")
              }
            >
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  aria-label={"Select page at position " + (index + 1)}
                  type="checkbox"
                  checked={selected.has(item.id)}
                  disabled={busy}
                  onChange={(e) =>
                    update(
                      {
                        selected: e.target.checked
                          ? [...selected, item.id]
                          : [...selected].filter((id) => id !== item.id),
                      },
                      true,
                    )
                  }
                  className="accent-indigo-600"
                />
                #{index + 1}
              </label>
              {item.page === null ? (
                <div className="my-2 flex h-40 items-center justify-center rounded bg-slate-50 text-sm text-slate-500">
                  Blank page
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  aria-label={
                    "Preview source page " +
                    (item.page + 1) +
                    " at position " +
                    (index + 1)
                  }
                  onClick={(e) => preview(e, item)}
                  className="my-2 block w-full rounded focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <PdfPreview
                    document={doc}
                    page={item.page + 1}
                    rotation={item.rotation}
                    thumbnail
                    tile
                    paused={busy}
                  />
                </button>
              )}
              <p className="truncate text-xs text-slate-500">
                {item.page === null
                  ? "New blank"
                  : "Source page " + (item.page + 1)}
                {item.rotation ? " · +" + item.rotation + "°" : ""}
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                <button
                  type="button"
                  aria-label={"Move page " + (index + 1) + " earlier"}
                  disabled={busy || index === 0}
                  onClick={() => move(index, index - 1)}
                  className="rounded border border-slate-200 p-2 text-slate-600 disabled:opacity-30"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={"Rotate page at position " + (index + 1)}
                  disabled={busy}
                  onClick={() =>
                    edit(
                      pages.map((p, i) =>
                        i === index
                          ? { ...p, rotation: (p.rotation + 90) % 360 }
                          : p,
                      ),
                    )
                  }
                  className="rounded border border-slate-200 p-2 text-slate-600 disabled:opacity-30"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={"Move page " + (index + 1) + " later"}
                  disabled={busy || index === pages.length - 1}
                  onClick={() => move(index, index + 1)}
                  className="rounded border border-slate-200 p-2 text-slate-600 disabled:opacity-30"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {total > 1 && (
        <div className="flex items-center justify-between gap-2 text-sm text-slate-600">
          <button
            type="button"
            disabled={busy || gridPage === 1}
            onClick={() => update({ gridPage: gridPage - 1 }, true)}
            className={PDF_BUTTON + " border border-slate-200"}
          >
            Previous pages
          </button>
          <span>
            {gridPage} / {total}
          </span>
          <button
            type="button"
            disabled={busy || gridPage === total}
            onClick={() => update({ gridPage: gridPage + 1 }, true)}
            className={PDF_BUTTON + " border border-slate-200"}
          >
            Next pages
          </button>
        </div>
      )}
    </>
  );
}

PdfPageEditor.propTypes = {
  tool: PropTypes.string,
  document: PropTypes.object,
};
