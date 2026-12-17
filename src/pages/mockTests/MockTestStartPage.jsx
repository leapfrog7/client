import Loading from "../../components/Loading";
import { pageFrame } from "../../components/layout/pageFrame";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PropTypes from "prop-types";
import { FiArrowLeft, FiPlayCircle, FiRefreshCw } from "react-icons/fi";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import MockParticipantAccess from "./MockParticipantAccess";
import MockStartDetails from "./MockStartDetails";
import { getPublicMockTestById, startOrResumeAttempt } from "./mockPublicApi";
import { clearMockSession } from "./mockSession";
import useMockWindowRefresh from "./useMockWindowRefresh";

function MockStartScreen({ mockTestId }) {
  const navigate = useNavigate();
  const [response, setResponse] = useState(null);
  const [session, setSession] = useState(null);
  const [accessKey, setAccessKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [startError, setStartError] = useState("");
  const [clockNow, setClockNow] = useState(Date.now);
  const mounted = useRef(false);
  const loadingTest = useRef(false);
  const startingTest = useRef(false);
  const test = response?.data;
  const tests = useMemo(() => test ? [test] : [], [test]);
  const status = test?.computedStatus;

  const loadTest = useCallback(async () => {
    if (loadingTest.current) return;
    loadingTest.current = true;
    setLoading(true);
    setLoadError("");
    try {
      const next = await getPublicMockTestById(mockTestId);
      if (!next.data?._id) throw new Error("The mock test details could not be loaded.");
      if (mounted.current) setResponse(next);
    } catch (failure) {
      if (mounted.current) setLoadError(failure.message || "The mock test details could not be loaded.");
    } finally {
      loadingTest.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [mockTestId]);

  useEffect(() => {
    mounted.current = true;
    void loadTest();
    return () => { mounted.current = false; };
  }, [loadTest]);

  useMockWindowRefresh(tests, response, loadTest);

  useEffect(() => {
    if (status !== "active") return;
    const update = () => setClockNow(Date.now());
    update();
    const timer = setInterval(update, 15000);
    window.addEventListener("pageshow", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pageshow", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [status]);

  const serverNow = (Date.parse(response?.serverNow) || clockNow) +
    Math.max(0, clockNow - (response?.requestTiming?.wallReceivedAt ?? clockNow));
  const remainingMs = test ? Math.max(0, Date.parse(test.endAt) - serverNow) : null;
  const canStart = Boolean(session && (status === "active" || status === "closed"));

  async function start() {
    if (!canStart || loadingTest.current || startingTest.current) return;
    startingTest.current = true;
    setStarting(true);
    setStartError("");
    try {
      const next = await startOrResumeAttempt(mockTestId);
      const attempt = next.data.attempt;
      if (mounted.current) navigate("/mock-tests/" + (attempt.isFinal ? "result/" : "attempt/") + attempt._id);
    } catch (failure) {
      if (!mounted.current) return;
      setStartError(failure.message);
      if (failure.code === "MOCK_SESSION_EXPIRING" || failure.code === "MOCK_SESSION_REQUIRED") {
        clearMockSession();
        setSession(null);
        setAccessKey(value => value + 1);
      }
    } finally {
      startingTest.current = false;
      if (mounted.current) setStarting(false);
    }
  }

  function participantReady(next) {
    setSession(next);
    if (next) setStartError("");
  }

  return (
    <main className={pageFrame + " space-y-4 py-5 text-sm text-us27-ink sm:space-y-5 sm:py-8 sm:text-base lg:space-y-4 lg:pt-6"}>
      <header className={"flex flex-wrap items-end justify-between gap-x-5 gap-y-3 border-b border-us27-line pb-3 " +
        (test ? "lg:border-0 lg:pb-0" : "")}>
        <h1 className={"min-w-0 text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl " + (test ? "lg:sr-only" : "")}>
          Start or resume your mock test
        </h1>
        <div className={"flex min-w-0 flex-wrap gap-2 " + (test ? "lg:w-full lg:justify-between" : "")}>
          <HomeLink to="/mock-tests" className="no-underline lg:border-transparent lg:bg-transparent lg:hover:bg-slate-100">
            <FiArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> Back to mocks
          </HomeLink>
          <HomeButton onClick={loadTest} variant="text" disabled={loading || starting} className="lg:border-transparent lg:bg-transparent lg:hover:bg-slate-100">
            <FiRefreshCw aria-hidden="true" className="h-4 w-4 shrink-0" /> {loading ? "Checking status…" : "Refresh status"}
          </HomeButton>
        </div>
      </header>

      {loadError && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-red-50 p-3 text-red-800">
          <p role="alert" className="min-w-0 [overflow-wrap:anywhere]">{test ? "Showing the last loaded test details. " : ""}{loadError}</p>
          {!test && <HomeLink to="/mock-tests/results" className="no-underline">View my results</HomeLink>}
        </div>
      )}
      {!test && loading && <Loading label="Loading mock test…" />}
      {test && (
        <div className="grid min-w-0 items-start gap-3 sm:gap-4 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-stretch lg:gap-0 lg:overflow-hidden lg:rounded-xl lg:border lg:border-us27-line lg:bg-white">
          <MockStartDetails test={test} remainingMs={remainingMs} />
          <section aria-labelledby="mock-entry-access" className="min-w-0 space-y-3.5 rounded-xl border border-us27-line bg-white p-3.5 sm:p-5 lg:space-y-4 lg:rounded-none lg:border-0 lg:border-l lg:bg-slate-50 lg:p-6 xl:p-7">
            <h2 id="mock-entry-access" className="text-lg font-semibold leading-snug text-us27-brand sm:text-xl">Participant access</h2>
            <fieldset disabled={starting} className="min-w-0">
              <MockParticipantAccess key={accessKey} onReady={participantReady} forStart desktopEntry />
            </fieldset>

            <div className="space-y-2.5 border-t border-us27-line pt-3 lg:border-0 lg:pt-0">
              {status === "upcoming" ? (
                <p className="text-us27-muted">You can sign in now. The test is available once it opens.</p>
              ) : status === "closed" ? (
                <p className="text-us27-muted">The test window has closed. {session ? "Find your earlier attempt below." : "Sign in with the profile you used to take this mock."}</p>
              ) : (
                <p className="text-us27-muted lg:text-sm">{session ? <><span className="lg:hidden">Ready to continue. </span>One attempt per participant.</> : "Sign in above to start or resume. One attempt per participant."}</p>
              )}
              {startError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-red-800 [overflow-wrap:anywhere]">{startError}</p>}
              <div className="flex min-w-0 flex-wrap gap-2 lg:grid lg:grid-cols-1">
                <HomeButton variant="primary" onClick={start} disabled={!canStart || loading || starting}>
                  <FiPlayCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                  {status === "closed" ? (starting ? "Looking up attempt…" : "Find my attempt") : (starting ? "Starting…" : "Start / Resume Test")}
                </HomeButton>
                {status === "closed" && <HomeLink to="/mock-tests/results" className="no-underline">View my results</HomeLink>}
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

MockStartScreen.propTypes = { mockTestId: PropTypes.string.isRequired };

export default function MockTestStartPage() {
  const { mockTestId } = useParams();
  return <MockStartScreen key={mockTestId} mockTestId={mockTestId} />;
}
