import { useSyncExternalStore } from "react";
import {
  STUDY_TEXT_OPTIONS,
  getStudyTextPreference,
  getDefaultStudyTextPreference,
  setStudyTextSize,
  subscribeStudyTextSize,
} from "../../util/studyTextPreference";
import SettingsSection from "./SettingsSection";
export default function ReadingPreferences() {
  const preference = useSyncExternalStore(
    subscribeStudyTextSize,
    getStudyTextPreference,
    getDefaultStudyTextPreference,
  );
  return (
    <SettingsSection
      id="reading-settings"
      title="Reading preferences"
      description="Adjust question, answer and current-affairs text. Menus and timers keep their usual size."
    >
      <fieldset aria-describedby="reading-save-status">
        <legend className="mb-2 text-sm font-medium text-slate-800">
          Study text size
        </legend>
        <div className="grid grid-cols-2 gap-2 min-[416px]:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
          {STUDY_TEXT_OPTIONS.map(({ value, label }) => (
            <label
              key={value}
              className={
                "relative flex min-h-11 cursor-pointer items-center justify-center min-w-0 rounded-lg border px-1.5 py-2 text-center text-sm font-semibold [overflow-wrap:anywhere] focus-within:ring-2 focus-within:ring-us27-brand focus-within:ring-offset-2 " +
                (preference.size === value
                  ? "border-us27-brand bg-us27-brand text-white"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50")
              }
            >
              <input
                type="radio"
                name="study-text-size"
                value={value}
                checked={preference.size === value}
                onChange={() => setStudyTextSize(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-2 text-sm leading-5 text-us27-muted">
        Small uses tighter spacing for answers and articles.
      </p>
      <div
        className="mt-4 min-w-0 rounded-xl bg-slate-50 p-4"
        aria-label="Text size preview"
      >
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Preview
        </p>
        <p className="study-copy text-base leading-7 text-slate-800">
          Which part of the Constitution deals with <strong>Fundamental Rights</strong>?
        </p>
      </div>
      <p
        id="reading-save-status"
        role="status"
        className={
          "mt-3 text-xs leading-5 " +
          (preference.persistent ? "text-slate-500" : "text-amber-800")
        }
      >
        {preference.persistent
          ? "Saved in this browser on this device only."
          : "Applied for this tab. Browser storage is unavailable, so this choice may not survive a reload."}
      </p>
      <button
        type="button"
        disabled={preference.size === "default"}
        onClick={() => setStudyTextSize("default")}
        className="mt-2 min-h-11 rounded-lg px-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:cursor-default disabled:text-slate-400"
      >
        Restore default text size
      </button>
      <p className="mt-2 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">
        Current-affairs reading progress is separate: it is kept on this device
        and synced in batches to your account while you use Current Affairs.
        Check its sync status there.
      </p>
    </SettingsSection>
  );
}
