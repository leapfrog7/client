import { useState } from "react";
import PropTypes from "prop-types";
import { usePdfTool } from "./pdfWorkspaceHooks";
import {
  readPresets,
  savePreset,
  forgetPreset,
} from "../../../util/pdfTools/pdfPresets";
export default function PdfPresets({ tool }) {
  const { config, update, busy } = usePdfTool(tool),
    [notice, setNotice] = useState(""),
    [saved, setSaved] = useState(() => {
      try {
        return readPresets(window.localStorage)[tool];
      } catch {
        return null;
      }
    });
  const act = (kind) => {
    try {
      if (kind === "save") {
        setSaved(savePreset(window.localStorage, tool, config)[tool]);
        setNotice("Settings saved on this device.");
      } else if (kind === "apply") {
        if (saved) update(saved);
        setNotice(
          "Saved settings applied. Check your page selection and text.",
        );
      } else {
        setSaved(forgetPreset(window.localStorage, tool)[tool]);
        setNotice("Saved settings removed.");
      }
    } catch {
      setNotice(
        "This browser could not save settings. Your current work is unchanged.",
      );
    }
  };
  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs text-slate-500 md:text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-medium text-slate-700">
          Settings on this device
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={() => act("save")}
          className="rounded px-1 py-1 text-indigo-700 disabled:opacity-40"
        >
          Save settings
        </button>
        {saved && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => act("apply")}
              className="rounded px-1 py-1 text-indigo-700 disabled:opacity-40"
            >
              Apply saved settings
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => act("forget")}
              className="rounded px-1 py-1 text-slate-600 disabled:opacity-40"
            >
              Forget saved settings
            </button>
          </>
        )}
      </div>
      <p className="mt-1 leading-5">
        Optional. Saves format choices only — never files, filenames, page
        selections or custom text.
      </p>
      {notice && (
        <p role="status" className="mt-1 text-indigo-800">
          {notice}
        </p>
      )}
    </div>
  );
}
PdfPresets.propTypes = { tool: PropTypes.string.isRequired };
