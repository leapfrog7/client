import { pageFrame } from "../../../../components/layout/pageFrame";
import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { HomeButton } from "../../../../components/homepage/HomeControls";
import usePYQAttempt from "../hooks/usePYQAttempt";
import Results from "../Results";
import { pyq, newRequestKey, messageFor } from "../pyqApi";
import ActivePYQAttempt from "./ActivePYQAttempt";

export default function PYQAttemptView({ id, onExit, onOpen, fromSavedScores = false }) {
  const session = usePYQAttempt(id);
  const [actionError, setActionError] = useState("");
  const [retryAction, setRetryAction] = useState("");
  const requestKeys = useRef(new Map());
  const retrying = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const { attempt: a, loading, error, load } = session;

  async function retrySubset(retry) {
    if (retrying.current) return;
    retrying.current = true;
    setRetryAction(retry);
    setActionError("");
    const requestKey = requestKeys.current.get(retry) || newRequestKey();
    requestKeys.current.set(retry, requestKey);
    try {
      const next = await pyq.post("/attempts", { requestKey, sourceAttemptId: id, retry });
      requestKeys.current.delete(retry);
      if (mounted.current) onOpen(next);
    } catch (e) {
      if (mounted.current) setActionError(messageFor(e));
    } finally {
      retrying.current = false;
      if (mounted.current) setRetryAction("");
    }
  }

  if (loading) return <p role="status" className={pageFrame + " py-5 text-sm text-us27-muted"}>Loading saved attempt…</p>;
  if (!a) return (
    <div role="alert" className={pageFrame + " space-y-3 py-5"}>
      <p>{error}</p>
      <div className="flex flex-wrap gap-2">
        <HomeButton variant="primary" onClick={load}>Retry attempt</HomeButton>
        <HomeButton onClick={onExit}>{fromSavedScores ? "Back to saved scores" : "Back to selection"}</HomeButton>
      </div>
    </div>
  );
  if (a.status === "submitted") return <div>
    {a.result.latePayloadIgnored && <p role="status" className="p-3">The final request arrived after time ended. Your previously saved answers were submitted.</p>}
    <Results questions={a.questions} evaluatedResponses={a.result.evaluatedResponses} score={a.result.score}
      remainingTime={a.result.remainingTime} usedSeconds={a.result.usedSeconds} durationSeconds={a.durationSeconds}
      contextCaption={[a.paperType, a.topic || "Full paper", a.years.join(", ")].join(" · ")}
      submittedAt={a.submittedAt} assistedCount={a.revealed.length} retryAction={retryAction} retryError={actionError}
      resultKind={a.kind} exportPath={"/attempts/" + a._id + "/export"} onGoHome={onExit} fromSavedScores={fromSavedScores}
      onRetryWrong={a.result.wrong ? () => retrySubset("wrong") : undefined}
      onRetryUnanswered={a.result.unanswered ? () => retrySubset("unanswered") : undefined} />
  </div>;
  if (a.status !== "active") return (
    <div className={pageFrame + " space-y-3 py-5"}>
      <p>This unfinished attempt was reset.</p>
      <HomeButton onClick={onExit}>{fromSavedScores ? "Back to saved scores" : "Back to selection"}</HomeButton>
    </div>
  );
  return <ActivePYQAttempt session={session} onExit={onExit} />;
}

PYQAttemptView.propTypes = { id: PropTypes.string.isRequired, onExit: PropTypes.func.isRequired, onOpen: PropTypes.func.isRequired, fromSavedScores: PropTypes.bool };
