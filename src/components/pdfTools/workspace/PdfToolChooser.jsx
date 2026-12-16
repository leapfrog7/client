import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Check,
  Files,
  Minimize2,
  Scissors,
  RotateCw,
  Image,
  ListOrdered,
} from "lucide-react";
import { usePdfWorkspace } from "./pdfWorkspaceHooks";
import { TOOLS, COMMON_TOOLS } from "./pdfWorkspaceState";
const icons = {
  merge: Files,
  compress: Minimize2,
  split: Scissors,
  rotate: RotateCw,
  images: Image,
  number: ListOrdered,
};
const choiceGrid = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2 sm:grid-cols-2 lg:grid-cols-3";

export default function PdfToolChooser() {
  const { activeTool, selectTool, state } = usePdfWorkspace();
  const count = state.documents.length;
  const [chooser, setChooser] = useState({ open: true, count });
  const change = useRef(null);
  const expanded = chooser.open && chooser.count === count;
  const setExpanded = (open) => setChooser({ open, count });
  const active = TOOLS.find((t) => t.id === activeTool);
  const choose = (id) => {
    selectTool(id);
    setExpanded(false);
    requestAnimationFrame(() => change.current?.focus({ preventScroll: true }));
  };
  const card = (tool) => {
    const selected = activeTool === tool.id,
      Icon = icons[tool.id] || Files;
    return (
      <button
        key={tool.id}
        type="button"
        aria-label={"Choose " + tool.label}
        aria-pressed={selected}
        onClick={() => choose(tool.id)}
        className={
          "flex min-h-[5.25rem] min-w-0 items-start gap-2.5 rounded-lg border p-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 " +
          (selected
            ? "border-indigo-300 bg-indigo-50 text-indigo-900"
            : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-slate-50")
        }
      >
        <Icon
          aria-hidden="true"
          className="mt-0.5 hidden h-5 w-5 shrink-0 text-indigo-600 sm:block"
        />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 flex-wrap items-center justify-between gap-1 text-sm font-semibold md:text-base">
            {tool.label}
            {selected && (
              <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
            )}
          </span>
          <span className="mt-1 block text-xs leading-5 text-slate-500 md:text-sm">
            {tool.description}
          </span>
        </span>
      </button>
    );
  };
  return (
    <section
      aria-label="Choose a PDF tool"
      className="mb-3 rounded-xl border border-slate-200 bg-white p-3 [overflow-wrap:anywhere] sm:p-4"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-500 md:text-sm">
            {expanded ? "What would you like to do?" : "Current tool"}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900 md:text-base">
            {expanded ? "Choose a PDF tool" : active.label}
          </p>
        </div>
        <button
          ref={change}
          type="button"
          aria-expanded={expanded}
          aria-controls="pdf-tool-choices"
          onClick={() => setExpanded(!expanded)}
          className="inline-flex min-h-11 min-w-0 max-w-full flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          {expanded ? "Close chooser" : "Change tool"}
          {expanded ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </div>
      <div id="pdf-tool-choices" hidden={!expanded}>
        <div
          className={"mt-3 " + choiceGrid}
          aria-label="Common PDF tools"
        >
          {COMMON_TOOLS.map((id) => card(TOOLS.find((t) => t.id === id)))}
        </div>
        <details className="mt-3 border-t border-slate-100 pt-1">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500">
            More tools{" "}
            <span className="font-normal text-slate-500">
              — organize, export and more
            </span>
          </summary>
          <div
            className={choiceGrid}
            aria-label="More PDF tools"
          >
            {TOOLS.filter((t) => !COMMON_TOOLS.includes(t.id)).map(card)}
          </div>
        </details>
        <p className="mt-2 text-xs leading-5 text-slate-500 md:text-sm">
          Switch tools whenever you need. Selected files stay in this tab until
          you clear them or leave the page.
        </p>
      </div>
    </section>
  );
}
