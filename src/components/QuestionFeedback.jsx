import { useEffect, useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FiAlertTriangle, FiCheck, FiHelpCircle, FiInfo, FiMessageSquare, FiTarget, FiThumbsUp, FiZap } from "react-icons/fi";
import { authFetch, currentToken } from "../auth/session";
import { SERVER_ORIGIN } from "../util/serverConfig";
import { HomeButton } from "./homepage/HomeControls";
import { focus } from "./homepage/ui";
import ResponsiveDialog from "./common/ResponsiveDialog";

const reactions = [
  { label: "Helpful", Icon: FiThumbsUp },
  { label: "Confusing", Icon: FiHelpCircle },
  { label: "Needs More Info", Icon: FiInfo },
  { label: "Too Easy", Icon: FiZap },
  { label: "Challenging", Icon: FiTarget },
];
const endpoint = SERVER_ORIGIN + "/api/v1/quiz/QuestionFeedback";
const emptyError = { isError: false, description: "" };

export default function QuestionFeedback({ questionId, questionNumber, userId, onClose }) {
  const [saved, setSaved] = useState(null);
  const [loadState, setLoadState] = useState("loading");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [reporting, setReporting] = useState(false);
  const [description, setDescription] = useState("");
  const [issue, setIssue] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const reportButton = useRef(null);
  const descriptionRef = useRef(null);
  const descriptionId = useId();
  const issueId = useId();

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ userId, questionId });
    async function loadFeedback() {
      try {
        const response = await authFetch(endpoint + "?" + params, {
          signal: controller.signal,
          headers: { Authorization: "Bearer " + currentToken() },
        });
        if (!response.ok) throw new Error("Could not load feedback");
        const { feedback } = await response.json();
        if (controller.signal.aborted) return;
        setSaved(feedback || null);
        setLoadState("ready");
      } catch {
        if (!controller.signal.aborted) setLoadState("error");
      }
    }
    loadFeedback();
    return () => controller.abort();
  }, [questionId, userId, loadAttempt]);

  useEffect(() => {
    if (reporting) descriptionRef.current?.focus();
  }, [reporting]);

  useEffect(() => {
    if (notice) reportButton.current?.focus({ preventScroll: true });
  }, [notice]);

  async function saveFeedback(reaction, error, isReport) {
    if (saving.current) return;
    saving.current = true;
    setPending(true);
    setIssue("");
    setNotice("");
    try {
      const response = await authFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + currentToken() },
        body: JSON.stringify({ questionId, userId, reaction, error }),
      });
      if (!response.ok) throw new Error("Could not save feedback");
      setSaved({ reaction, error });
      setNotice(isReport ? "Error report sent." : "Feedback saved.");
      setReporting(false);
    } catch {
      setIssue(isReport ? "Couldn’t send your report. Try again." : "Couldn’t save your feedback. Try again.");
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  function toggleReport() {
    setIssue("");
    if (!reporting) setDescription(saved?.error?.description || "");
    setReporting(!reporting);
  }

  function submitReport(event) {
    event.preventDefault();
    const text = description.trim();
    if (!text) {
      setIssue("Describe what’s wrong with this question.");
      descriptionRef.current?.focus();
      return;
    }
    saveFeedback(saved?.reaction ?? null, { isError: true, description: text }, true);
  }

  return (
    <ResponsiveDialog title="Question feedback" description={"Question " + questionNumber}
      icon={<FiMessageSquare className="h-[18px] w-[18px]" />} onClose={onClose}>
      {loadState === "loading" && <p role="status" className="text-sm text-us27-muted">Loading feedback…</p>}
      {loadState === "error" && (
        <>
          <p role="alert" className="text-sm text-rose-800">Couldn’t load your feedback.</p>
          <HomeButton variant="text" onClick={() => {
            setLoadState("loading");
            setLoadAttempt(attempt => attempt + 1);
          }}>Try again</HomeButton>
        </>
      )}
      {loadState === "ready" && (
        <>
          {notice && <p role="status" className="mb-2 text-sm font-semibold text-emerald-800">{notice}</p>}
          {!reporting && (saved?.reaction ? (
            <p className="flex items-center gap-1.5 text-sm text-us27-ink">
              <FiCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-700" /> {saved.reaction}
            </p>
          ) : (
            <div role="group" aria-label="Quick reactions" className="grid gap-1.5 sm:grid-cols-2">
              {reactions.map(({ label, Icon }) => (
                <button key={label} type="button" disabled={pending}
                  onClick={() => saveFeedback(label, saved?.error || emptyError, false)}
                  className={"flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2 text-left text-sm font-medium text-us27-brand [overflow-wrap:anywhere] hover:bg-slate-100 disabled:opacity-60 " + focus}>
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="min-w-0">{label}</span>
                </button>
              ))}
            </div>
          ))}
          <div className={reporting ? "" : "mt-2 border-t border-us27-line pt-1"}>
            <button ref={reportButton} type="button" aria-expanded={reporting} onClick={toggleReport} disabled={pending}
              className={"inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-left text-sm font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-60 " + focus}>
              <FiAlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
              {reporting ? "Cancel report" : saved?.error?.isError ? "Edit error report" : "Report an error"}
            </button>
            {!reporting && saved?.error?.isError && <p className="px-1 text-sm text-us27-muted">Error report saved</p>}
            {reporting && (
              <form onSubmit={submitReport} noValidate className="space-y-2 px-1">
                <label htmlFor={descriptionId} className="block text-sm font-semibold">Describe the issue</label>
                <textarea id={descriptionId} ref={descriptionRef} rows={3} maxLength={300} required
                  aria-invalid={issue ? true : undefined} aria-describedby={issue ? issueId : undefined}
                  value={description} disabled={pending}
                  onChange={event => { setDescription(event.target.value); setIssue(""); }}
                  className={"w-full min-w-0 resize-y rounded-lg border border-us27-line px-3 py-2 text-base sm:text-sm " + focus} />
                <HomeButton variant="primary" type="submit" disabled={pending} className="w-full sm:w-auto">
                  {pending ? "Sending report…" : "Send report"}
                </HomeButton>
              </form>
            )}
          </div>
          {pending && !reporting && <p role="status" className="mt-2 text-sm text-us27-muted">Saving feedback…</p>}
          {issue && <p id={issueId} role="alert" className="mt-2 text-sm text-rose-800">{issue}</p>}
        </>
      )}
    </ResponsiveDialog>
  );
}

QuestionFeedback.propTypes = {
  questionId: PropTypes.string.isRequired,
  questionNumber: PropTypes.number.isRequired,
  userId: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
};
