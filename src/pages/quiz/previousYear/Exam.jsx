import Loading from "../../../components/Loading";
import { pageFrame } from "../../../components/layout/pageFrame";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Results from "./Results";
import PaperBrowser from "./components/PaperBrowser";
import PYQDiscoveryHeader from "./components/PYQDiscoveryHeader";
import AttemptHistory from "./components/AttemptHistory";
import PYQAttemptView from "./components/PYQAttemptView";
import { HomeButton } from "../../../components/homepage/HomeControls";
import { action, focus } from "../../../components/navigation/ui";
import { getUserIdFromToken } from "../../../util/decodeJWT";
import { pyq, messageFor, openFullPaper, attemptQuery } from "./pyqApi";

export default function Exam() {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const fromSavedScores = useLocation().state?.fromSavedPyqScores === true;
  const id = search.get("attempt");
  const savedResult = id ? null : search.get("savedResult");
  const [papers, setPapers] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ year: "", paperType: "" });
  const [pending, setPending] = useState(null);
  const [legacy, setLegacy] = useState(null);
  const [retryResult, setRetryResult] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const requestKeys = useRef(new Map());
  const paperRequest = useRef(null);

  const fetchPapers = useCallback(async () => {
    paperRequest.current?.abort();
    const abort = new AbortController();
    paperRequest.current = abort;
    setLoadError("");
    setLoading(true);
    try {
      const data = await pyq.get("/available-papers", { signal: abort.signal });
      if (!abort.signal.aborted) setPapers(data);
    } catch (e) {
      if (!abort.signal.aborted) setLoadError(e.response?.data?.message || "Available papers could not be loaded.");
    } finally {
      if (!abort.signal.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (!id && !savedResult) fetchPapers();
    return () => paperRequest.current?.abort();
  }, [id, savedResult, fetchPapers]);

  useEffect(() => {
    if (!savedResult) return;
    const controller = new AbortController();
    setLegacy(null);
    pyq.get("/latest-result/" + getUserIdFromToken() + "/" + savedResult, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setLegacy({ id: savedResult, data }); })
      .catch(error => {
        if (!controller.signal.aborted) setLegacy({
          id: savedResult, error: error.response?.data?.message || "The saved result could not be loaded.",
        });
      });
    return () => controller.abort();
  }, [savedResult, retryResult]);

  const open = a => {
    navigate(a.kind === "topic" ? "/pages/quiz/pyq/topic/quiz?" + attemptQuery(a) : "?attempt=" + a._id);
  };

  async function start(paper, resume = false) {
    if (pending) return;
    setPending({ id: paper._id, operation: "open" });
    setError("");
    try {
      open(await openFullPaper(paper, resume, requestKeys.current));
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setPending(null);
    }
  }

  function view(paper) {
    if (paper.latestAttemptId) return open({ _id: paper.latestAttemptId });
    navigate("?savedResult=" + paper._id);
  }

  async function reset(paperId) {
    if (pending) return;
    setPending({ id: paperId, operation: "reset" });
    setError("");
    try {
      await pyq.post("/exam-sessions/" + getUserIdFromToken() + "/" + paperId + "/reset-timer", {});
      await fetchPapers();
      setRefresh(n => n + 1);
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setPending(null);
    }
  }

  const exit = () => {
    if (fromSavedScores) { navigate(-1); return; }
    setLegacy(null);
    navigate("/pages/quiz/previousYear/Exam");
    setRefresh(n => n + 1);
  };
  if (id) return <PYQAttemptView key={id} id={id} onExit={exit} onOpen={open} fromSavedScores={fromSavedScores} />;
  if (savedResult) {
    const result = legacy?.id === savedResult ? legacy : null;
    if (!result) return <Loading label="Loading saved result…" />;
    if (result.error) return (
      <div role="alert" className={pageFrame + " space-y-2 py-5 text-sm text-red-800 sm:py-6"}>
        <p>{result.error}</p>
        <div className="flex flex-wrap gap-2">
          <HomeButton onClick={() => setRetryResult(count => count + 1)}>Retry result</HomeButton>
          <HomeButton onClick={exit}>{fromSavedScores ? "Back to saved scores" : "Back to papers"}</HomeButton>
        </div>
      </div>
    );
    const { paper, result: score } = result.data;
    return <Results questions={paper.questions} evaluatedResponses={score.evaluatedResponses} score={score.score}
      remainingTime={score.remainingTime} usedSeconds={score.usedSeconds ?? null} durationSeconds={7200}
      contextCaption={[paper.paperType, paper.year].join(" · ")} submittedAt={score.submittedAt} onGoHome={exit} fromSavedScores={fromSavedScores} resultKind="paper"
      exportPath={"/latest-result/" + getUserIdFromToken() + "/" + paper._id + "/export"} />;
  }

  return (
    <div className={pageFrame + " space-y-4 py-5 sm:space-y-5 sm:py-8"}>
      <PYQDiscoveryHeader title="Previous-year papers">
        {"Choose a year and paper for a timed practice session."}
      </PYQDiscoveryHeader>
      {loadError && (
        <div role="alert" className="flex flex-wrap items-center gap-x-3 rounded-md bg-red-50 px-3 py-1.5 text-sm text-red-800">
          <span>{loadError}</span>
          <button type="button" onClick={fetchPapers} className={action + " " + focus + " bg-white sm:text-sm"}>Retry papers</button>
        </div>
      )}
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!papers && !loadError && <Loading label="Loading available papers…" variant="papers" />}
      {papers && (
        <fieldset aria-busy={!!pending || loading} disabled={!!pending || loading} className="min-w-0">
          <legend className="sr-only">Filter and choose a paper</legend>
          <PaperBrowser papers={papers} filters={filters} onFilter={setFilters} pending={pending}
            onStart={start} onResume={paper => start(paper, true)} onViewResult={view} onResetTimer={reset} />
        </fieldset>
      )}
      <details className="border-t border-us27-line text-sm text-us27-muted">
        <summary className={"min-h-11 cursor-pointer rounded-md py-3 font-semibold text-us27-brand " + focus}>How timed practice works</summary>
        <p className="pb-2 leading-relaxed">
          Each paper has 120 minutes and uses UPSC-style negative marking. It submits when time runs out.
          Use Save and exit to pause the timer. Retakes keep earlier scores.
        </p>
      </details>
      <AttemptHistory kind="paper" refresh={refresh} onOpen={open} />
    </div>
  );
}
