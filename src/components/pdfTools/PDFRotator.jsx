import {
  PdfToolPanel,
  PdfField,
  PDF_INPUT,
  PDF_BUTTON,
} from "./workspace/PdfControls";
import { usePdfTool } from "./workspace/pdfWorkspaceHooks";
export default function PDFRotator() {
  const { config: c, update, busy, documents } = usePdfTool("rotate"),
    count = documents[0]?.count || 1,
    page = Math.min(c.page || 1, count),
    delta = (Number(c.bulk) || 0) + (Number(c.rotations[page - 1]) || 0);
  const rotate = (amount) =>
    update({
      rotations: {
        ...c.rotations,
        [page - 1]:
          ((((c.rotations[page - 1] || 0) + amount) % 360) + 360) % 360,
      },
    });
  const all = (amount) =>
    update({ bulk: (((c.bulk + amount) % 360) + 360) % 360 });
  return (
    <PdfToolPanel
      tool="rotate"
      actionLabel="Apply Rotation"
      canRun={!!c.bulk || Object.values(c.rotations).some(Boolean)}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
        <PdfField label="Page to rotate">
          <input
            aria-label="Page to rotate"
            type="number"
            min="1"
            max={count}
            value={page}
            disabled={busy || !documents.length}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isSafeInteger(n) && n > 0)
                update({ page: Math.min(n, count) }, true);
            }}
            className={PDF_INPUT + " w-full"}
          />
        </PdfField>
        <span className="pb-2 text-sm md:text-base text-slate-500">
          of {count} · {((delta % 360) + 360) % 360}° added
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[-90, 90, 180].map((n) => (
          <button
            key={n}
            type="button"
            disabled={busy || !documents.length}
            title={"Rotate this page " + (n > 0 ? "+" : "") + n + "°"}
            onClick={() => rotate(n)}
            className={PDF_BUTTON + " border border-slate-200 text-slate-700"}
          >
            {n > 0 ? "+" : ""}
            {n}°
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs md:text-sm text-slate-500">
          All pages:
        </span>
        {[-90, 90, 180].map((n) => (
          <button
            key={n}
            type="button"
            disabled={busy || !documents.length}
            aria-label={"Rotate all " + (n > 0 ? "+" : "") + n + "°"}
            onClick={() => all(n)}
            className="rounded-md border border-slate-200 px-2 py-1.5 text-sm md:text-base text-slate-600 disabled:opacity-35"
          >
            {n > 0 ? "+" : ""}
            {n}°
          </button>
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={() => update({ bulk: 0, rotations: {} })}
          className="ml-auto rounded px-2 py-1.5 text-sm md:text-base text-indigo-700 disabled:opacity-35"
        >
          Reset rotations
        </button>
      </div>
    </PdfToolPanel>
  );
}
