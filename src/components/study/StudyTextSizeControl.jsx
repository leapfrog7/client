import { useSyncExternalStore } from "react";
import { STUDY_TEXT_OPTIONS, getStudyTextSize, getDefaultStudyTextSize, setStudyTextSize, subscribeStudyTextSize } from "../../util/studyTextPreference";

export default function StudyTextSizeControl() {
  const size = useSyncExternalStore(subscribeStudyTextSize, getStudyTextSize, getDefaultStudyTextSize);
  return <div className="min-w-0 shrink-0 print:hidden">
    <label title="Reading text size" className="inline-flex max-w-full items-center gap-1.5 text-xs text-slate-600">
      <span>Text</span>
      <select aria-label="Study text size" value={size} onChange={event => setStudyTextSize(event.target.value)}
        onKeyDown={event => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) event.stopPropagation(); }}
        className="min-h-11 w-[5.75rem] min-w-0 max-w-full rounded-md border border-slate-300 bg-slate-50 px-1 py-0 text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600 sm:w-20 sm:text-sm">
        {STUDY_TEXT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </label>
  </div>;
}
