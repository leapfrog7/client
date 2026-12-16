import { pageFrame } from "../../components/layout/pageFrame";
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FiArrowLeft, FiFileText } from "react-icons/fi";
import { useParams } from "react-router-dom";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import MockAttemptResultSummary from "./MockAttemptResultSummary";
import MockParticipantAccess from "./MockParticipantAccess";
import { getAttemptResult } from "./mockPublicApi";

function ParticipantAttemptResult({ attemptId, canReview }) {
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true, timer;
    async function load() {
      setLoading(true);
      try {
        const response = await getAttemptResult(attemptId);
        if (!response.data || typeof response.data !== "object") throw new Error("The mock result could not be loaded.");
        if (!active) return;
        setResult(response.data);
        setError("");
        if (response.data.submissionPending) timer = setTimeout(load, 1500);
      } catch (failure) {
        if (active) setError(failure.message || "The mock result could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; clearTimeout(timer); };
  }, [attemptId, retry]);

  const refresh = () => { setError(""); setLoading(true); setRetry(value => value + 1); };

  return (
    <>
      {error && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-lg bg-red-50 p-3 text-sm text-red-900">
          <p role="alert" className="min-w-0 [overflow-wrap:anywhere]">{error}</p>
          <HomeButton onClick={refresh} disabled={loading}>Retry loading result</HomeButton>
        </div>
      )}
      {!result && loading && <p role="status" className="rounded-lg bg-slate-50 p-3 text-us27-muted">Loading result…</p>}
      {result && !result.isFinal && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-lg bg-slate-50 p-3 text-us27-muted">
          <p role="status">{result.submissionPending ? "Time is up. Waiting for submission confirmation." : "Your attempt is still in progress."}</p>
          {!result.submissionPending && <HomeLink to={"/mock-tests/attempt/" + attemptId} className="no-underline">Resume attempt</HomeLink>}
        </div>
      )}
      {result?.isFinal && <MockAttemptResultSummary result={result} onRefresh={refresh} refreshing={loading} canReview={canReview} />}
    </>
  );
}

ParticipantAttemptResult.propTypes = { attemptId: PropTypes.string.isRequired, canReview: PropTypes.bool.isRequired };

export default function MockResultPage({ canReview }) {
  const { attemptId } = useParams();
  const [session, setSession] = useState(null);
  return (
    <main className={pageFrame + " space-y-4 py-5 text-sm text-us27-ink sm:space-y-5 sm:py-8 sm:text-base"}>
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">Your attempt summary</h1>
        <div className="flex min-w-0 flex-wrap gap-2">
          <HomeLink to="/mock-tests/results" className="no-underline">
            <FiFileText aria-hidden="true" className="h-4 w-4 shrink-0" /> My mock results
          </HomeLink>
          <HomeLink to="/mock-tests" className="no-underline">
            <FiArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> Back to mocks
          </HomeLink>
        </div>
      </header>
      {session && <ParticipantAttemptResult key={attemptId + ":" + session.account.id} attemptId={attemptId} canReview={canReview} />}
      <MockParticipantAccess onReady={setSession} forResults />
    </main>
  );
}

MockResultPage.propTypes = { canReview: PropTypes.bool.isRequired };
