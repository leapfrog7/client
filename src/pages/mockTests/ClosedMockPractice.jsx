import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FiGrid } from "react-icons/fi";
import { formatDuration } from "../Admin/mocks/mockFormatters";
import { HomeButton } from "../../components/homepage/HomeControls";
import ResponsiveDialog from "../../components/common/ResponsiveDialog";
import MockAttemptQuestion from "./MockAttemptQuestion";
import ClosedMockPracticeResult from "./ClosedMockPracticeResult";
import MockQuestionNavigator from "./MockQuestionNavigator";

export default function ClosedMockPractice({ paper }) {
  const [attempt, setAttempt] = useState(null);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(() => Math.ceil(paper.durationMs / 1000));
  const [confirming, setConfirming] = useState(false);
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const questionHeading = useRef(null);
  const finishButton = useRef(null);
  const jumpFrame = useRef(0);
  const deadline = attempt && !attempt.finishedAt ? attempt.deadline : null;

  const finish = useCallback((now) => {
    setNavigatorOpen(false);
    setAttempt((current) => current && !current.finishedAt
      ? { ...current, finishedAt: Math.min(now, current.deadline) }
      : current);
  }, []);

  useEffect(() => {
    if (deadline === null) return;
    function updateTimer() {
      const now = Date.now();
      setRemaining(Math.max(0, Math.ceil((deadline - now) / 1000)));
      if (now >= deadline) finish(now);
    }

    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    document.addEventListener("visibilitychange", updateTimer);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", updateTimer);
    };
  }, [deadline, finish]);

  useEffect(() => {
    if (deadline !== null) questionHeading.current?.focus();
  }, [deadline]);

  useEffect(() => () => cancelAnimationFrame(jumpFrame.current), []);

  useEffect(() => {
    if (!navigatorOpen) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = event => { if (event.matches) setNavigatorOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [navigatorOpen]);

  function start() {
    const firstAttempt = {
      deadline: Date.now() + paper.durationMs,
      answers: Array(paper.questions.length).fill(null),
      visited: new Set([0]),
      marked: new Set(),
      finishedAt: null,
    };
    setAttempt((current) => current ?? firstAttempt);
  }

  function hasPracticeTime() {
    if (deadline === null) return false;
    const now = Date.now();
    if (now < deadline) return true;
    finish(now);
    return false;
  }

  function goToQuestion(nextIndex) {
    if (nextIndex < 0 || nextIndex >= paper.questions.length || !hasPracticeTime()) return;
    setAttempt(current => current && !current.finishedAt && !current.visited.has(nextIndex)
      ? { ...current, visited: new Set([...current.visited, nextIndex]) }
      : current);
    setIndex(nextIndex);
    setNavigatorOpen(false);
    cancelAnimationFrame(jumpFrame.current);
    jumpFrame.current = requestAnimationFrame(() => questionHeading.current?.focus());
  }

  function toggleReview() {
    if (!hasPracticeTime()) return;
    setAttempt(current => {
      if (!current || current.finishedAt) return current;
      const marked = new Set(current.marked);
      if (marked.has(index)) marked.delete(index);
      else marked.add(index);
      return { ...current, marked };
    });
  }

  function choose(option) {
    if (!hasPracticeTime()) return;

    setAttempt((current) => {
      if (!current || current.finishedAt) return current;
      const answers = current.answers.slice();
      answers[index] = option;
      return { ...current, answers };
    });
  }

  if (attempt?.finishedAt) {
    return <ClosedMockPracticeResult paper={paper} attempt={attempt} />;
  }

  if (!attempt) {
    return (
      <section aria-labelledby="practice-ready" className="space-y-3 rounded-xl bg-slate-50 p-4 sm:p-6">
        <h2 id="practice-ready" className="text-base font-semibold text-us27-brand sm:text-lg">Ready to practise?</h2>
        <p className="flex flex-wrap gap-x-4 gap-y-1 font-medium text-us27-ink">
          <span>{paper.questions.length} questions</span>
          <span>{paper.durationMinutes} minutes</span>
          <span>+{paper.correctMarks} correct · −{Number(paper.negativeMarks.toFixed(4))} incorrect</span>
        </p>
        <p className="max-w-prose text-us27-muted">
          This practice is private and excluded from the leaderboard. Keep this page open while you work, then download the PDF to keep your answers and score.
        </p>
        <HomeButton onClick={start} variant="primary">Start practice</HomeButton>
      </section>
    );
  }

  const question = paper.questions[index];
  const selected = attempt.answers[index];
  const total = paper.questions.length;
  const answered = attempt.answers.filter(option => option !== null).length;
  const unanswered = total - answered;
  const answerSummary = answered + " of " + total + " answered";
  const entries = paper.questions.map(({ _id }, position) => ({
    id: _id,
    answered: attempt.answers[position] !== null,
    visited: attempt.visited.has(position),
    marked: attempt.marked.has(position),
  }));
  const navigator = (
    <MockQuestionNavigator entries={entries} currentIndex={index} locked={remaining <= 0}
      onJump={goToQuestion} onToggleReview={toggleReview} onClearResponse={() => choose(null)} />
  );

  return (
    <section aria-label="Timed practice" className="min-w-0 space-y-3">
      <div className="top-0 z-20 flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-slate-50 px-3 py-2 sm:px-4 [@media(min-height:38rem)]:sticky">
        <span className="text-us27-muted">{answerSummary}</span>
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <span role="timer" aria-live="off"
            className={"font-semibold tabular-nums " + (remaining <= 60 ? "text-red-800" : "text-us27-brand")}>
            Time left {formatDuration(remaining)}
          </span>
          <HomeButton variant="text" className="!px-2 lg:hidden" aria-haspopup="dialog" aria-expanded={navigatorOpen}
            onClick={event => {
              event.currentTarget.focus({ preventScroll: true });
              setNavigatorOpen(true);
            }}>
            <FiGrid className="h-4 w-4 shrink-0" aria-hidden="true" /> Questions
          </HomeButton>
        </div>
      </div>

      <div className="grid min-w-0 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.46fr)] lg:items-start lg:gap-5">
        <section aria-label="Current question" className="min-w-0 space-y-3 rounded-xl border border-us27-line bg-white p-3.5 sm:p-5">
          <MockAttemptQuestion
            question={question}
            index={index}
            count={total}
            selectedIndex={selected}
            marked={entries[index].marked}
            headingRef={questionHeading}
            onSelect={choose}
          />

          <div className="flex flex-wrap justify-between gap-2 border-t border-us27-line pt-3">
            <HomeButton disabled={index === 0} onClick={() => goToQuestion(index - 1)}>Previous</HomeButton>
            <HomeButton disabled={index === total - 1} onClick={() => goToQuestion(index + 1)}>Next</HomeButton>
          </div>
        </section>

        <aside aria-label="Question navigator" className="hidden min-w-0 rounded-xl bg-white p-4 ring-1 ring-us27-line lg:block">
          <h2 className="mb-2.5 font-semibold text-us27-brand">Question navigator</h2>
          {navigator}
        </aside>
      </div>

      {navigatorOpen && (
        <ResponsiveDialog title="Question navigator" description={answerSummary}
          icon={<FiGrid className="h-4 w-4" aria-hidden="true" />} onClose={() => setNavigatorOpen(false)}>
          {navigator}
        </ResponsiveDialog>
      )}

      <div className="space-y-2">
        <HomeButton
          ref={finishButton}
          aria-expanded={confirming}
          onClick={() => setConfirming(open => !open)}
        >
          Finish practice
        </HomeButton>
        {confirming && (
          <div className="space-y-3 rounded-lg bg-slate-50 p-3 sm:p-4">
            <p className="text-us27-muted">
              {unanswered
                ? `${unanswered} ${unanswered === 1 ? "question is" : "questions are"} unanswered.`
                : "You have answered every question."}
            </p>
            <div className="flex flex-wrap gap-2">
              <HomeButton variant="primary" onClick={() => finish(Date.now())}>Submit practice</HomeButton>
              <HomeButton onClick={() => {
                setConfirming(false);
                finishButton.current?.focus();
              }}>
                Keep practising
              </HomeButton>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

ClosedMockPractice.propTypes = {
  paper: PropTypes.shape({
    questions: PropTypes.arrayOf(PropTypes.object).isRequired,
    durationMinutes: PropTypes.number.isRequired,
    durationMs: PropTypes.number.isRequired,
    correctMarks: PropTypes.number.isRequired,
    negativeMarks: PropTypes.number.isRequired,
  }).isRequired,
};
