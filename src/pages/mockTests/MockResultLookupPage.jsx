import Loading from "../../components/Loading";
import { pageFrame } from "../../components/layout/pageFrame";
import { useEffect, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import MockParticipantAccess from "./MockParticipantAccess";
import MockResultHistory from "./MockResultHistory";
import { lookupResults } from "./mockPublicApi";

function ParticipantResults() {
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    lookupResults()
      .then(response => {
        if (!Array.isArray(response.data)) throw new Error("The mock results could not be loaded.");
        if (!cancelled) setResults(response.data);
      })
      .catch(failure => {
        if (!cancelled) setError(failure.message || "The mock results could not be loaded.");
      });
    return () => { cancelled = true; };
  }, [retry]);

  if (error) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50 p-3 text-red-800">
        <p role="alert" className="min-w-0 [overflow-wrap:anywhere]">{error}</p>
        <HomeButton onClick={() => { setError(""); setRetry(value => value + 1); }}>Retry results</HomeButton>
      </div>
    );
  }
  if (!results) return <Loading label="Loading results…" />;
  return <MockResultHistory results={results} />;
}

export default function MockResultLookupPage() {
  const [session, setSession] = useState(null);
  return (
    <main className={pageFrame + " space-y-4 py-5 text-sm text-us27-ink sm:space-y-5 sm:py-8 sm:text-base"}>
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">My mock results</h1>
        <HomeLink to="/mock-tests" className="no-underline">
          <FiArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> Back to Mock Tests
        </HomeLink>
      </header>
      <MockParticipantAccess onReady={setSession} forResults />
      {session && <ParticipantResults key={session.account.id} />}
    </main>
  );
}
