import { useState } from "react";
import { ChevronDown } from "lucide-react";
import PropTypes from "prop-types";
import { studyPapers } from "../../components/dashboard/dashboardModel";
import { HomeButton } from "../../components/homepage/HomeControls";
import { focus } from "../../components/homepage/ui";
import useResetTopicProgress, { resetProgressScope } from "../../components/quiz/useResetTopicProgress";
import ResetTopicProgressDialog from "../../components/quiz/ResetTopicProgressDialog";
import SettingsSection from "./SettingsSection";

export default function StudyProgressSettings({ userId, topicsByPaper, status, onRefresh }) {
  const [topicId, setTopicId] = useState("");
  const { topicToReset, requestReset, cancelReset, confirmReset, pendingTopicId, notice, clearNotice } =
    useResetTopicProgress(userId, status, onRefresh);
  const busy = pendingTopicId === topicId;
  const selected = studyPapers.flatMap(({ id }) => topicsByPaper[id] || [])
    .find(topic => topic.topicId && String(topic.topicId) === topicId);

  return (
    <SettingsSection id="study-progress-settings" title="Study settings"
      description="Manage attempted-question progress for individual topics.">
      <details className="group"
        onToggle={event => { if (event.currentTarget.open && status === "idle") onRefresh(); }}>
        <summary className={"flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md border border-us27-line px-3 py-2 text-sm font-semibold text-us27-brand hover:bg-slate-50 [&::-webkit-details-marker]:hidden " + focus}>
          Reset topic progress
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
        </summary>
        <p id="reset-study-scope" className="my-2 text-sm leading-relaxed text-us27-muted">{resetProgressScope}</p>
        {status === "error" && (
          <div className="flex flex-wrap items-center gap-2">
            <p role="status" className="text-sm text-us27-muted">Couldn’t load the topic list.</p>
            <HomeButton onClick={onRefresh}>Retry topics</HomeButton>
          </div>
        )}
        {["idle", "loading"].includes(status) && !busy &&
          <p role="status" className="text-sm text-us27-muted">Loading study topics…</p>}
        {(status === "ready" || busy) && (
          <div className="flex min-w-0 flex-wrap items-end gap-2">
            <label className="grid min-w-0 flex-1 basis-40 gap-1 text-sm font-semibold text-us27-brand">
              Topic to reset
              <select className={"min-h-11 w-full min-w-0 rounded-md border border-us27-line bg-white px-3 text-sm text-us27-ink disabled:opacity-50 " + focus}
                value={topicId} disabled={busy}
                onChange={event => { setTopicId(event.target.value); clearNotice(); }}>
                <option value="">Select topic</option>
                {studyPapers.map(paper => (
                  <optgroup key={paper.id} label={paper.label}>
                    {(topicsByPaper[paper.id] || []).filter(topic => topic.topicId).map(topic => (
                      <option key={topic.topicId} value={String(topic.topicId)}>{topic.title}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <HomeButton aria-disabled={!selected || busy || status !== "ready"} aria-describedby="reset-study-scope"
              className="!border-rose-200 !text-rose-800 hover:!bg-rose-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
              onClick={event => {
                if (!selected || busy || status !== "ready") return;
                event.currentTarget.focus({ preventScroll: true });
                requestReset(selected);
              }}>
              {busy ? "Resetting…" : "Reset progress"}
            </HomeButton>
          </div>
        )}
        {notice?.topicId === topicId && <p role="status" className="mt-2 text-sm text-us27-muted">{notice.text}</p>}
      </details>
      {topicToReset && <ResetTopicProgressDialog topicTitle={topicToReset.title} onCancel={cancelReset} onConfirm={confirmReset} />}
    </SettingsSection>
  );
}

StudyProgressSettings.propTypes = {
  userId: PropTypes.string.isRequired,
  topicsByPaper: PropTypes.object.isRequired,
  status: PropTypes.string.isRequired,
  onRefresh: PropTypes.func.isRequired,
};
