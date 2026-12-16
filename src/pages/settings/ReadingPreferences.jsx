import { useSyncExternalStore } from "react";
import {
  getStudyTextPreference,
  getDefaultStudyTextPreference,
  setStudyTextSize,
  subscribeStudyTextSize,
} from "../../util/studyTextPreference";
import SettingsSection from "./SettingsSection";
const choices = [
  { value: "default", label: "Default" },
  { value: "larger", label: "Larger" },
  { value: "largest", label: "Largest" },
];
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
        <div className="grid grid-cols-3 gap-2">
          {choices.map(({ value, label }) => (
            <label
              key={value}
              className={
                "relative flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-2 py-3 text-sm font-semibold focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 " +
                (preference.size === value
                  ? "border-indigo-600 bg-indigo-50 text-indigo-800"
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
      <div
        className="mt-4 min-w-0 rounded-xl bg-slate-50 p-4"
        aria-label="Text size preview"
      >
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Preview
        </p>
        <p className="study-copy text-base leading-7 text-slate-800">
          Read comfortably and focus on the question.{" "}
          <strong>Important details</strong> scale with your chosen text size.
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
          ? "Saved on this device, in this browser. This text-size preference is not synced to your account."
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
