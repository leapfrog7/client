import { pageFrame } from "../../components/layout/pageFrame";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiClock, FiGrid, FiLogOut, FiSave } from "react-icons/fi";
import ResponsiveDialog from "../../components/common/ResponsiveDialog";
import { HomeButton, HomeLink } from "../../components/homepage/HomeControls";
import LoadingState from "../../components/mocks/LoadingState";
import StudyTextSizeControl from "../../components/study/StudyTextSizeControl";
import { formatDuration } from "../Admin/mocks/mockFormatters";
import MockAttemptQuestion from "./MockAttemptQuestion";
import MockParticipantAccess from "./MockParticipantAccess";
import MockQuestionNavigator from "./MockQuestionNavigator";
import { attemptDeadline, millisecondsLeft } from "./mockClock";
import { getAttemptClock, pauseAttempt, resumeAttemptById, saveAttemptAnswers, submitAttempt } from "./mockPublicApi";
import { clearMockDraft, clearMockSession, getMockSession, readMockDraft, writeMockDraft } from "./mockSession";

const iconSize = "h-4 w-4 shrink-0";

function newSaveId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
}

function MockAttemptPage() {
  const { attemptId } = useParams(), navigate = useNavigate();
  const [session, setSession] = useState(getMockSession);
  const [accessKey, setAccessKey] = useState(0);
  const [attempt, setAttempt] = useState(null), [mockTest, setMockTest] = useState(null);
  const [questions, setQuestions] = useState([]), [answers, setAnswers] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [mobileNavigatorOpen, setMobileNavigatorOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(""), [saveState, setSaveState] = useState("Saved"), [conflict, setConflict] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const live = useRef({ answers: [], currentQuestionIndex: 0 }), revision = useRef(0);
  const pendingSave = useRef(null);
  const deadlineRef = useRef(null), inFlight = useRef(null), submitInFlight = useRef(false);
  const confirmedSignature = useRef(""), pendingSubmission = useRef(null), lastRetry = useRef(0);
  const submitRef = useRef(null), saveRef = useRef(null);
  const questionHeadingRef = useRef(null), toolbarRef = useRef(null), jumpFrame = useRef(null);
  const mounted = useRef(true), recoverySequence = useRef(0);
  const invalidateRecovery = useCallback(() => { recoverySequence.current++; }, []);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; invalidateRecovery(); }; }, [invalidateRecovery]);
  const sessionRef = useRef(session); sessionRef.current = session;
  const conflictRef = useRef(conflict); conflictRef.current = conflict;
  function signature(value) { return JSON.stringify(value); }
  function persist(value = live.current) {
    if (!sessionRef.current) return;
    const ok = writeMockDraft(sessionRef.current.account.id, attemptId, {
      ...value, revision: revision.current, pending: signature(value) !== confirmedSignature.current,
      submissionPending: Boolean(pendingSubmission.current), pendingSave: pendingSave.current, deadlineAt: attempt?.deadlineAt,
    });
    if (!ok) setError("This browser could not keep a local backup. Keep the page open and check that answers are saved.");
  }
  function applyAnswers(value) {
    live.current = value; setAnswers(value.answers); setCurrentQuestionIndex(value.currentQuestionIndex);
  }
  function actionFailure(err) {
    if (err.code === "ANSWER_CONFLICT") { conflictRef.current = true; setConflict(true); setSaveState("Newer answers exist in another tab"); }
    else setSaveState(navigator.onLine ? "Not saved — retry pending" : "Offline — changes pending");
    setError(err.message);
    if (["MOCK_SESSION_REQUIRED", "MOCK_SESSION_EXPIRING"].includes(err.code)) { clearMockSession(); setSession(null); setQuestions([]); setAccessKey(key => key + 1); }
  }
  async function recover(discardLocal = false) {
    const sequence = ++recoverySequence.current;
    if (!getMockSession()) { setSession(null); setQuestions([]); setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const response = await resumeAttemptById(attemptId), data = response.data, saved = data.attempt;
      if (!mounted.current || sequence !== recoverySequence.current) return;
      if (saved.isFinal) {
        clearMockDraft(getMockSession().account.id, attemptId);
        navigate("/mock-tests/result/" + attemptId, { replace: true }); return;
      }
      revision.current = saved.answerRevision;
      const serverValue = { answers: (saved.answers || []).map(a => ({
        questionId: a.questionId, selectedOptionIndex: a.selectedOptionIndex ?? null,
        isVisited: Boolean(a.isVisited), isMarkedForReview: Boolean(a.isMarkedForReview),
      })), currentQuestionIndex: Math.min(saved.currentQuestionIndex || 0, data.questions.length - 1) };
      confirmedSignature.current = signature(serverValue);
      const draft = discardLocal ? null : readMockDraft(getMockSession().account.id, attemptId);
      let value = serverValue;
      const usable = draft?.pending || draft?.submissionPending;
      const differs = usable && signature({ answers: draft.answers, currentQuestionIndex: draft.currentQuestionIndex }) !== confirmedSignature.current;
      const ownLostAcknowledgement = draft?.pendingSave?.id && draft.pendingSave.id === saved.lastSaveId && draft.pendingSave.baseRevision === draft.revision && saved.answerRevision === draft.revision + 1;
      const conflicting = differs && draft.revision !== saved.answerRevision && !ownLostAcknowledgement;
      pendingSave.current = !conflicting && !ownLostAcknowledgement && draft?.pendingSave && draft.revision === saved.answerRevision ? draft.pendingSave : null;
      if (differs && !conflicting) value = { answers: draft.answers, currentQuestionIndex: Math.min(draft.currentQuestionIndex || 0, data.questions.length - 1) };
      pendingSubmission.current = draft?.submissionPending && !conflicting ? value : null;
      conflictRef.current = Boolean(conflicting); setConflict(Boolean(conflicting));
      setSaveState(conflicting ? "Newer answers exist in another tab" : differs ? "Restored local changes — waiting to save" : "Saved");
      if (conflicting) setError("Another tab saved a newer version. Your local backup was kept. Use Reload saved answers to continue with the server version.");
      setAttempt(saved); setMockTest(data.mockTest); setQuestions(data.questions); applyAnswers(value);
      deadlineRef.current = attemptDeadline(response);
      setRemainingSeconds(Math.max(0, Math.ceil(millisecondsLeft(deadlineRef.current) / 1000)));
    } catch (err) { if (mounted.current && sequence === recoverySequence.current) { actionFailure(err); setQuestions([]); } }
    finally { if (mounted.current && sequence === recoverySequence.current) setLoading(false); }
  }
  useEffect(() => {
    // Session credentials are never passed in browser history.
    recover();
    return invalidateRecovery;
    // Each attempt/session hydrates from its authoritative server snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, session?.account?.id, invalidateRecovery]);

  async function saveNow({ pause = false } = {}) {
    if (inFlight.current) return inFlight.current;
    if (submitInFlight.current || conflictRef.current || !questions.length || millisecondsLeft(deadlineRef.current) <= 8000 || pendingSubmission.current) return;
    const sequence = recoverySequence.current;
    const snapshot = pendingSave.current?.snapshot || { ...live.current, answers: live.current.answers.map(a => ({ ...a })) };
    if (!pause && signature(snapshot) === confirmedSignature.current) return;
    pendingSave.current ||= { id: newSaveId(), baseRevision: revision.current, snapshot };
    const saveOperation = pendingSave.current;
    persist(); setSaving(true); setSaveState("Saving...");
    const operation = (async () => {
      try {
        const response = await (pause ? pauseAttempt : saveAttemptAnswers)(attemptId, snapshot.answers,
          { revision: saveOperation.baseRevision, saveId: saveOperation.id, currentQuestionIndex: snapshot.currentQuestionIndex });
        if (!mounted.current || sequence !== recoverySequence.current) return;
        const saved = response.data.attempt;
        if (saved.isFinal) { navigate("/mock-tests/result/" + attemptId); return; }
        if (response.code === "MOCK_DEADLINE") return;
        revision.current = saved.answerRevision;
        pendingSave.current = null;
        confirmedSignature.current = signature(snapshot);
        setSaveState(signature(live.current) === confirmedSignature.current ? "Saved at " + new Date().toLocaleTimeString() : "Changes pending");
        setError(""); persist();
        if (pause) navigate("/mock-tests");
      } catch (err) { if (mounted.current && sequence === recoverySequence.current) actionFailure(err); throw err; }
      finally { if (mounted.current && sequence === recoverySequence.current) setSaving(false); }
    })();
    inFlight.current = operation;
    try { await operation; } finally { inFlight.current = null; }
  }
  saveRef.current = saveNow;
  async function handleSubmitAttempt() {
    if (submitInFlight.current || conflictRef.current || !questions.length) return;
    const sequence = recoverySequence.current;
    submitInFlight.current = true; setSubmitting(true); setError("");
    pendingSubmission.current ||= { ...live.current, answers: live.current.answers.map(a => ({ ...a })) };
    persist();
    try {
      // Autosave stops eight seconds before expiry and has a four-second timeout.
      if (inFlight.current) {
        try { await inFlight.current; }
        catch (err) { if (["ANSWER_CONFLICT", "MOCK_SESSION_REQUIRED"].includes(err.code)) throw err; }
      }
      if (conflictRef.current) return;
      const response = await submitAttempt(attemptId, pendingSubmission.current.answers, { revision: revision.current, pendingSaveId: pendingSave.current?.id });
      if (!mounted.current || sequence !== recoverySequence.current) return;
      if (!response.data.attempt.isFinal) throw new Error("Submission is still pending. Please retry.");
      clearMockDraft(sessionRef.current.account.id, attemptId);
      navigate("/mock-tests/result/" + attemptId, { replace: true });
    } catch (err) { if (mounted.current && sequence === recoverySequence.current) actionFailure(err); }
    finally { submitInFlight.current = false; if (mounted.current && sequence === recoverySequence.current) setSubmitting(false); lastRetry.current = Date.now(); }
  }
  submitRef.current = handleSubmitAttempt;

  useEffect(() => {
    if (loading || !questions.length) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil(millisecondsLeft(deadlineRef.current) / 1000));
      setRemainingSeconds(left);
      const stillInGrace = Math.min(deadlineRef.current.monotonic - performance.now(), deadlineRef.current.wall - Date.now()) > -4000;
      if (!left && Date.now() - lastRetry.current > (stillInGrace ? 1000 : 5000) && !conflictRef.current) submitRef.current();
    }, 250);
    const retryOnline = () => { if (pendingSubmission.current || millisecondsLeft(deadlineRef.current) <= 0) submitRef.current(); else saveRef.current().catch(() => {}); };
    const warnUnsaved = event => {
      if (signature(live.current) !== confirmedSignature.current || pendingSubmission.current) {
        event.preventDefault(); event.returnValue = "";
      }
    };
    window.addEventListener("online", retryOnline);
    window.addEventListener("beforeunload", warnUnsaved);
    return () => { clearInterval(timer); window.removeEventListener("online", retryOnline); window.removeEventListener("beforeunload", warnUnsaved); };
  }, [loading, questions.length]);

  useEffect(() => {
    if (loading || !questions.length || submitting || conflict) return;
    const run = () => { if (millisecondsLeft(deadlineRef.current) > 8000 && !pendingSubmission.current) saveRef.current().catch(() => {}); };
    const debounce = setTimeout(run, 1500);
    return () => clearTimeout(debounce);
  }, [answers, currentQuestionIndex, loading, questions.length, submitting, conflict]);

  useEffect(() => {
    if (loading || !questions.length) return;
    const heartbeat = setInterval(() => { if (!pendingSubmission.current) saveRef.current().catch(() => {}); }, 10000);
    return () => clearInterval(heartbeat);
  }, [loading, questions.length]);
  useEffect(() => {
    if (loading || !questions.length) return;
    let busy = false, cancelled = false;
    const syncClock = async () => {
      if (document.visibilityState !== "visible" || busy || submitInFlight.current) return;
      busy = true;
      try {
        const response = await getAttemptClock(attemptId);
        if (cancelled) return;
        if (response.data.isFinal) { navigate("/mock-tests/result/" + attemptId, { replace: true }); return; }
        deadlineRef.current = attemptDeadline(response);
        setRemainingSeconds(Math.ceil(millisecondsLeft(deadlineRef.current) / 1000));
      } catch (err) { if (!cancelled) {
        if (err.code === "MOCK_SESSION_REQUIRED") actionFailure(err);
        else setError("Unable to recheck the timer. Your existing timer and local answers are preserved. Check your connection.");
      } }
      finally { busy = false; }
    };
    document.addEventListener("visibilitychange", syncClock); window.addEventListener("pageshow", syncClock);
    return () => { cancelled = true; document.removeEventListener("visibilitychange", syncClock); window.removeEventListener("pageshow", syncClock); };
    // Clock synchronization must never replace unsaved answers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, loading, questions.length, navigate]);

  function updateAnswer(questionId, selectedOptionIndex) {
    if (remainingSeconds <= 0 || submitting || pendingSubmission.current || conflict) return;
    const value = { ...live.current, answers: live.current.answers.map(a =>
      String(a.questionId) === String(questionId) ? { ...a, selectedOptionIndex, isVisited: true } : a) };
    applyAnswers(value); persist(value); setSaveState("Changes pending");
  }
  function clearAnswer(questionId) { updateAnswer(questionId, null); }
  function goToQuestion(index) {
    if (attemptLocked || index < 0 || index >= questions.length) return;
    const { currentQuestionIndex: previousIndex, answers: previousAnswers } = live.current;
    const value = {
      currentQuestionIndex: index,
      answers: previousAnswers.map((answer, i) =>
        (i === previousIndex || i === index) && !answer.isVisited ? { ...answer, isVisited: true } : answer),
    };
    applyAnswers(value); persist(value); setMobileNavigatorOpen(false);
    if (signature(value) !== confirmedSignature.current) setSaveState("Changes pending");

    cancelAnimationFrame(jumpFrame.current);
    jumpFrame.current = requestAnimationFrame(() => {
      const heading = questionHeadingRef.current;
      if (!heading) return;
      heading.focus({ preventScroll: true });
      const toolbarBottom = Math.max(0, toolbarRef.current?.getBoundingClientRect().bottom ?? 0);
      const headingTop = heading.getBoundingClientRect().top;
      if (headingTop < toolbarBottom + 12 || headingTop > window.innerHeight - 56) {
        window.scrollBy({ top: headingTop - toolbarBottom - 12, behavior: "instant" });
      }
    });
  }

  function toggleReview() {
    if (attemptLocked) return;
    const value = { ...live.current, answers: live.current.answers.map((a, i) => i === currentQuestionIndex ? { ...a, isVisited: true, isMarkedForReview: !a.isMarkedForReview } : a) };
    applyAnswers(value); persist(value); setSaveState("Changes pending");
  }

  const navigationItems = useMemo(() => {
    const byQuestion = new Map(answers.map(answer => [String(answer.questionId), answer]));
    return questions.map(question => {
      const id = String(question._id || question.id);
      const answer = byQuestion.get(id);
      return {
        id,
        answered: hasSelectedOption(answer?.selectedOptionIndex),
        visited: Boolean(answer?.isVisited),
        marked: Boolean(answer?.isMarkedForReview),
      };
    });
  }, [answers, questions]);
  const answeredCount = answers.filter(a => hasSelectedOption(a.selectedOptionIndex)).length;
  const totalQuestions = questions.length;
  const noAnswerCount = totalQuestions - answeredCount;
  const currentQuestion = questions[currentQuestionIndex], currentAnswer = answers[currentQuestionIndex];
  const lowTime = remainingSeconds !== null && remainingSeconds <= 300;
  const timeOver = remainingSeconds === 0;
  const finalSeconds = remainingSeconds !== null && remainingSeconds <= 8;
  const submissionPending = Boolean(pendingSubmission.current);
  const attemptLocked = timeOver || submitting || submissionPending || conflict;
  const waitingForReceipt = (timeOver || submitting || submissionPending) && !conflict;
  const saveDisabled = attemptLocked || saving || finalSeconds;

  useEffect(() => {
    if (attemptLocked) {
      setMobileNavigatorOpen(false);
      setConfirmState(null);
    }
  }, [attemptLocked]);

  useEffect(() => () => cancelAnimationFrame(jumpFrame.current), []);

  useEffect(() => {
    if (!mobileNavigatorOpen) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = event => { if (event.matches) setMobileNavigatorOpen(false); };
    wide.addEventListener("change", closeOnDesktop);
    return () => wide.removeEventListener("change", closeOnDesktop);
  }, [mobileNavigatorOpen]);

  const handleSave = () => saveNow().catch(() => {});
  const openConfirm = type => event => {
    event.currentTarget.focus({ preventScroll: true });
    setConfirmState(type);
  };
  const closeConfirm = () => setConfirmState(null);

  async function handleConfirmAction() {
    const action = confirmState;
    closeConfirm();
    if (action === "submit") await handleSubmitAttempt();
    else await saveNow({ pause: true }).catch(() => {});
  }

  if (loading) return <LoadingState message="Loading test..." />;
  if (!questions.length) {
    return (
      <main className={pageFrame + " space-y-4 py-5 text-sm text-us27-ink sm:py-8 sm:text-base"}>
        <HomeLink to="/mock-tests" className="no-underline">
          <FiArrowLeft aria-hidden="true" className={iconSize} /> Back to mocks
        </HomeLink>
        <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">Resume your mock test</h1>
        <section aria-label="Participant access" className="min-w-0 space-y-3 rounded-xl border border-us27-line bg-white p-3.5 sm:p-5">
          <p className="text-us27-muted">Your original timer continues while you reconnect.</p>
          <MockParticipantAccess key={accessKey} onReady={setSession} forStart />
          {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-red-800 [overflow-wrap:anywhere]">{error}</p>}
          <HomeButton variant="primary" disabled={!session} onClick={() => recover()}>Recover Attempt</HomeButton>
        </section>
      </main>
    );
  }

  const questionNavigator = (
    <MockQuestionNavigator entries={navigationItems} currentIndex={currentQuestionIndex} locked={attemptLocked}
      onJump={goToQuestion} onToggleReview={toggleReview}
      onClearResponse={() => { if (currentQuestion) clearAnswer(currentQuestion._id || currentQuestion.id); }} />
  );
  const timerValue = remainingSeconds === null ? "--:--" : formatDuration(remainingSeconds);
  const saveLabel = waitingForReceipt ? (submitting ? "Submitting…" : "Awaiting receipt") : compactSaveLabel(saveState);
  const summary = answeredCount + "/" + totalQuestions + " answered";
  const confirmingSubmission = confirmState === "submit";

  return (
    <main className="min-w-0 bg-slate-50/70 pb-6 text-sm text-us27-ink sm:pb-8 sm:text-base">
      <header ref={toolbarRef} className="top-0 z-20 border-y border-us27-line bg-white [@media(min-height:38rem)]:sticky">
        <div className={pageFrame + " flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-1.5 sm:gap-x-4 sm:py-2"}>
          <div className="flex min-w-0 flex-1 basis-28 flex-wrap items-center gap-x-2 gap-y-0.5 sm:gap-x-3">
            <div role="timer" aria-label="Time remaining" aria-live="off"
              className={"inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1.5 font-semibold tabular-nums " +
                (timeOver ? "bg-red-50 text-red-800" : lowTime ? "bg-amber-100 text-amber-900" : "bg-us27-brand/5 text-us27-brand")}>
              <FiClock aria-hidden="true" className={iconSize} /> {timerValue}
            </div>
            <p role="status" title={waitingForReceipt ? undefined : saveState} className={"min-w-0 text-sm [overflow-wrap:anywhere] " +
              (error || conflict ? "font-medium text-amber-900" : "text-us27-muted")}>
              {saveLabel}
            </p>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
            <HomeButton variant="text" className="!px-2 sm:!px-3 lg:hidden"
              aria-haspopup="dialog" aria-expanded={mobileNavigatorOpen} disabled={attemptLocked}
              onClick={event => {
                event.currentTarget.focus({ preventScroll: true });
                setMobileNavigatorOpen(true);
              }}>
              <FiGrid aria-hidden="true" className={"hidden sm:block " + iconSize} /> Questions
            </HomeButton>
            <HomeButton variant="primary" className="!px-2 sm:!px-3" disabled={attemptLocked} onClick={openConfirm("submit")}>
              Submit
            </HomeButton>
          </div>
        </div>
      </header>

      <div className={pageFrame + " space-y-3 py-3 sm:space-y-4 sm:py-5"}>
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="min-w-0 text-lg font-semibold leading-tight text-us27-brand [overflow-wrap:anywhere] sm:text-2xl">
            {attempt?.mockTestTitle || mockTest?.title || "Mock test"}
          </h1>
          <p className="font-medium tabular-nums text-us27-muted lg:hidden">{summary}</p>
        </div>

        {(error || waitingForReceipt || finalSeconds) && (
          <section aria-label="Attempt status" className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-lg bg-amber-50 px-3 py-2.5 text-sm leading-relaxed text-amber-950">
            <div className="min-w-0 max-w-prose [overflow-wrap:anywhere]">
              {waitingForReceipt && <p className="font-semibold">
                {timeOver ? "Time is up. Confirming your submission." : submitting ? "Sending your answers for confirmation." : "Your submission is awaiting confirmation."}
              </p>}
              {finalSeconds && !timeOver && !submissionPending && !conflict && (
                <p>Final seconds. Your answers submit when time runs out.</p>
              )}
              {error && <p role="alert">{error}</p>}
            </div>
            {conflict && (
              <HomeButton onClick={() => {
                clearMockDraft(session.account.id, attemptId); pendingSubmission.current = null; recover(true);
              }}>
                Reload saved answers
              </HomeButton>
            )}
            {waitingForReceipt && !submitting && (
              <HomeButton onClick={handleSubmitAttempt}>Retry submission</HomeButton>
            )}
          </section>
        )}

        <div className="grid min-w-0 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.46fr)] lg:items-start lg:gap-5">
          <section aria-label="Current question" className="min-w-0 rounded-xl border border-us27-line bg-white p-3.5 sm:p-5">
            <fieldset disabled={attemptLocked} className="min-w-0">
              <legend className="sr-only">Answer and navigate</legend>
              {currentQuestion && (
                <MockAttemptQuestion question={currentQuestion} index={currentQuestionIndex} count={totalQuestions}
                  selectedIndex={hasSelectedOption(currentAnswer?.selectedOptionIndex) ? Number(currentAnswer.selectedOptionIndex) : null}
                  marked={Boolean(currentAnswer?.isMarkedForReview)} headingRef={questionHeadingRef}
                  onSelect={index => updateAnswer(currentQuestion._id || currentQuestion.id, index)} />
              )}
              <div className="mt-4 flex min-w-0 flex-wrap justify-between gap-2 border-t border-us27-line pt-3">
                <HomeButton onClick={() => goToQuestion(currentQuestionIndex - 1)} disabled={currentQuestionIndex === 0}>
                  <FiChevronLeft aria-hidden="true" className={iconSize} /> Previous
                </HomeButton>
                {currentQuestionIndex < totalQuestions - 1 ? (
                  <HomeButton variant="primary" onClick={() => goToQuestion(currentQuestionIndex + 1)}>
                    Next <FiChevronRight aria-hidden="true" className={iconSize} />
                  </HomeButton>
                ) : (
                  <HomeButton variant="primary" onClick={openConfirm("submit")}>Submit Test</HomeButton>
                )}
              </div>
            </fieldset>
          </section>

          <aside aria-label="Question navigator" className="hidden min-w-0 rounded-xl bg-white p-4 ring-1 ring-us27-line lg:block">
            <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <h2 className="font-semibold text-us27-brand">Question navigator</h2>
              <p className="text-sm font-medium tabular-nums text-us27-muted">{summary}</p>
            </div>
            {questionNavigator}
          </aside>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 border-t border-us27-line pt-3">
          <div className="flex min-w-0 flex-wrap gap-2">
            <HomeButton onClick={handleSave} disabled={saveDisabled}>
              <FiSave aria-hidden="true" className={iconSize} /> {saving ? "Saving…" : "Save"}
            </HomeButton>
            <HomeButton onClick={openConfirm("pause")} disabled={saveDisabled}>
              <FiLogOut aria-hidden="true" className={iconSize} /> Save &amp; leave
            </HomeButton>
          </div>
          <StudyTextSizeControl />
        </div>
      </div>

      {mobileNavigatorOpen && !attemptLocked && (
        <ResponsiveDialog title="Question navigator" description={summary}
          icon={<FiGrid className={iconSize} />} onClose={() => setMobileNavigatorOpen(false)}>
          {questionNavigator}
        </ResponsiveDialog>
      )}
      {confirmState && !attemptLocked && (
        <ResponsiveDialog title={confirmingSubmission ? "Submit test" : "Save and leave"} onClose={closeConfirm}>
          {confirmingSubmission ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-semibold tabular-nums text-us27-brand">
              <p>{answeredCount} answered</p>
              <p className={noAnswerCount > 0 ? "text-amber-900" : "text-us27-muted"}>{noAnswerCount} without an answer</p>
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-us27-muted">
              {finalSeconds ? "Time is almost up. Stay on this page while the test submits." :
                "Your answers save before you leave. The timer keeps running while you are away."}
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <HomeButton onClick={closeConfirm}>Keep working</HomeButton>
            <HomeButton variant="primary" disabled={saving || (!confirmingSubmission && finalSeconds)} onClick={handleConfirmAction}>
              {confirmingSubmission ? "Submit" : "Save & leave"}
            </HomeButton>
          </div>
        </ResponsiveDialog>
      )}
    </main>
  );
}

function hasSelectedOption(value) {
  return value !== null && value !== undefined && value !== "";
}

function compactSaveLabel(status) {
  if (status.startsWith("Saved")) return "Saved";
  if (status === "Saving...") return "Saving…";
  if (status.startsWith("Offline")) return "Offline";
  if (status.startsWith("Not saved")) return "Save failed";
  if (status.startsWith("Newer answers")) return "Save conflict";
  return "Changes pending";
}

export default MockAttemptPage;
