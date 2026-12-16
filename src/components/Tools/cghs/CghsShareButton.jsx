import { useId, useState } from "react";
import PropTypes from "prop-types";
import { FiShare2, FiCheck } from "react-icons/fi";
import CghsDialog from "./CghsDialog";
export default function CghsShareButton({ title, text, url, label = "Share" }) {
  const [copied, setCopied] = useState(false),
    [manual, setManual] = useState(false),
    [busy, setBusy] = useState(false);
  const contentId = useId();
  const content = [text, url].filter(Boolean).join("\n");
  async function share() {
    if (busy) return;
    setBusy(true);
    setCopied(false);
    try {
      if (navigator.share) {
        try {
          await navigator.share({ title, text, ...(url ? { url } : {}) });
          return;
        } catch (error) {
          if (error.name === "AbortError") return;
        }
      }
      if (!navigator.clipboard?.writeText) {
        setManual(true);
        return;
      }
      try {
        await navigator.clipboard.writeText(content);
        setCopied(true);
      } catch {
        setManual(true);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={share}
        disabled={busy}
        aria-label={label}
        title={copied ? "Copied" : label}
        className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
      >
        {copied ? (
          <FiCheck aria-hidden="true" />
        ) : (
          <FiShare2 aria-hidden="true" />
        )}
        <span className="sr-only" role="status">
          {copied ? "Details copied" : ""}
        </span>
      </button>
      <CghsDialog
        open={manual}
        title="Share details"
        onClose={() => setManual(false)}
        description="Select and copy the details below, or share them on WhatsApp."
      >
        <label htmlFor={contentId} className="sr-only">
          Details to copy
        </label>
        <textarea
          id={contentId}
          readOnly
          value={content}
          rows={7}
          onFocus={(event) => event.target.select()}
          className="w-full rounded-xl border border-slate-300 p-3 text-base"
        />
        <a
          href={"https://wa.me/?text=" + encodeURIComponent(content)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Share on WhatsApp
        </a>
      </CghsDialog>
    </>
  );
}
CghsShareButton.propTypes = {
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  url: PropTypes.string,
  label: PropTypes.string,
};
