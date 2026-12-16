import { numberLabel } from "../../../util/pdfTools/pdfPhase3";
import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { ChevronLeft, ChevronRight, Eye, RefreshCw } from "lucide-react";
import {
  renderPdfPreview,
  renderImagePreview,
} from "../../../util/pdfTools/pdfPreviewService";
import { isCancelled } from "../../../util/pdfTools/pdfRuntime";

export default function PdfPreview({
  document: entry,
  page = 1,
  onPage,
  rotation = 0,
  overlay,
  paused = false,
  thumbnail = false,
  tile = false,
}) {
  const holder = useRef(null),
    canvas = useRef(null),
    painted = useRef(null),
    overlayCanvas = useRef(null);
  const [visible, setVisible] = useState(false),
    [width, setWidth] = useState(thumbnail ? 48 : 400),
    [status, setStatus] = useState(""),
    [retry, setRetry] = useState(0),
    [renderMeta, setRenderMeta] = useState(null);
  const signature = overlay
    ? JSON.stringify([
        overlay.start,
        overlay.label,
        overlay.position,
        overlay.font,
        overlay.margin,
        overlay.format,
        overlay.skipCover,
        entry?.count,
      ])
    : "";
  useEffect(() => {
    const node = holder.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([item]) => setVisible(item.isIntersecting),
      { rootMargin: "100px" },
    );
    observer.observe(node);
    const resize = new ResizeObserver(([item]) =>
      setWidth(Math.floor(item.contentRect.width)),
    );
    resize.observe(node);
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!entry || !visible || paused || !canvas.current || width < 1) return;
    const current = canvas.current,
      key = [page, width, rotation, retry].join("|");
    if (painted.current?.file === entry.file && painted.current.key === key)
      return;
    const controller = new AbortController();
    let alive = true;
    setStatus("Loading preview…");
    setRenderMeta(null);
    const timer = setTimeout(() => {
      (entry.kind === "image" ? renderImagePreview : renderPdfPreview)({
        file: entry.file,
        type: entry.type,
        pageNumber: page,
        canvas: current,
        width,
        maxHeight: thumbnail ? (tile ? 160 : 80) : 420,
        rotationDelta: rotation,
        signal: controller.signal,
      })
        .then((meta) => {
          if (alive) {
            painted.current = { file: entry.file, key };
            setRenderMeta(meta);
            setStatus("");
          }
        })
        .catch((error) => {
          if (alive && !isCancelled(error)) {
            setStatus("Preview unavailable");
            painted.current = null;
          }
        });
    }, 0);
    return () => {
      alive = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [entry, page, width, rotation, retry, visible, paused, thumbnail, tile]);
  useEffect(() => {
    const layer = overlayCanvas.current;
    if (!layer) return;
    layer.width = canvas.current?.width || 1;
    layer.height = canvas.current?.height || 1;
    const context = layer.getContext("2d");
    context.clearRect(0, 0, layer.width, layer.height);
    if (!overlay || !renderMeta) return;
    const timer = setTimeout(() => {
      const n = Number(overlay.start) + page - 1,
        font = Number(overlay.font),
        margin = Number(overlay.margin);
      if (
        !Number.isFinite(n) ||
        !Number.isFinite(font) ||
        font <= 0 ||
        !Number.isFinite(margin)
      )
        return;
      const scale = renderMeta.scale * renderMeta.unit,
        m = margin * scale,
        h = font * scale,
        text = numberLabel(overlay, page - 1, entry.count);
      if (text === null) return;
      context.fillStyle = "#111827";
      context.font = h + "px Arial, Helvetica, sans-serif";
      context.textBaseline = "alphabetic";
      context.textAlign = overlay.position.endsWith("center")
        ? "center"
        : overlay.position.endsWith("right")
          ? "right"
          : "left";
      const x =
          context.textAlign === "center"
            ? renderMeta.pixelWidth / 2
            : context.textAlign === "right"
              ? renderMeta.pixelWidth - m
              : m,
        y = overlay.position.startsWith("top")
          ? m + h
          : renderMeta.pixelHeight - m;
      context.fillText(text, x, y);
    }, 100);
    return () => clearTimeout(timer);
  }, [signature, renderMeta, page, overlay, entry]);
  useEffect(() => {
    const current = canvas.current;
    if (!visible && current) {
      current.width = 1;
      current.height = 1;
      painted.current = null;
    }
    return () => {};
  }, [visible]);
  useEffect(() => {
    const current = canvas.current;
    return () => {
      if (current) {
        current.width = 1;
        current.height = 1;
      }
    };
  }, []);
  if (!entry) return null;
  return (
    <div
      ref={holder}
      className={
        thumbnail
          ? tile
            ? "flex h-40 w-full items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50"
            : "flex h-20 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50"
          : "min-w-0"
      }
    >
      <div
        className={
          thumbnail
            ? "relative flex h-full w-full items-center justify-center"
            : "relative flex min-h-40 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100 p-2"
        }
      >
        <canvas
          ref={canvas}
          aria-label={
            thumbnail
              ? (entry.kind === "pdf" ? "First page of " : "Preview of ") +
                entry.file.name
              : "Preview of " + entry.file.name + ", page " + page
          }
          className={
            thumbnail
              ? tile
                ? "block max-h-40 max-w-full object-contain"
                : "block max-h-20 max-w-full object-contain"
              : "block h-auto max-h-[26rem] max-w-full rounded bg-white shadow-sm"
          }
        />
        {!thumbnail && overlay && (
          <canvas
            ref={overlayCanvas}
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] object-contain"
          />
        )}
        {status && (
          <div
            role={thumbnail ? undefined : "status"}
            className={
              thumbnail
                ? "absolute inset-0 flex items-center justify-center bg-slate-50 text-xs text-slate-500"
                : "absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50/90 p-3 text-sm md:text-base text-slate-500"
            }
          >
            {thumbnail ? <Eye className="h-4 w-4" /> : status}
            {!thumbnail && status === "Preview unavailable" && (
              <button
                type="button"
                onClick={() => setRetry((n) => n + 1)}
                className="inline-flex items-center gap-1 rounded border px-2 py-1 text-indigo-700"
              >
                <RefreshCw className="h-3 w-3" />
                Retry preview
              </button>
            )}
          </div>
        )}
      </div>
      {!thumbnail && entry.kind === "pdf" && onPage && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm md:text-base text-slate-600">
          <button
            type="button"
            aria-label="Previous preview page"
            disabled={page <= 1 || paused}
            onClick={() => onPage(page - 1)}
            className="rounded-md border border-slate-200 p-2 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <label className="flex items-center gap-1">
            Page
            <input
              aria-label="Preview page"
              type="number"
              min="1"
              max={entry.count}
              value={page}
              disabled={paused}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isSafeInteger(n) && n >= 1)
                  onPage(Math.min(n, entry.count));
              }}
              className="w-20 rounded-md border border-slate-200 px-1 py-1.5 text-center text-base"
            />
            <span>of {entry.count}</span>
          </label>
          <button
            type="button"
            aria-label="Next preview page"
            disabled={page >= entry.count || paused}
            onClick={() => onPage(page + 1)}
            className="rounded-md border border-slate-200 p-2 disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
PdfPreview.propTypes = {
  document: PropTypes.object,
  page: PropTypes.number,
  onPage: PropTypes.func,
  rotation: PropTypes.number,
  overlay: PropTypes.object,
  paused: PropTypes.bool,
  thumbnail: PropTypes.bool,
  tile: PropTypes.bool,
};
