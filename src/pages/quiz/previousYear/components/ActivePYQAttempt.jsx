import { pageFrame } from "../../../../components/layout/pageFrame";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { ChevronLeft, ChevronRight, Clock3, Eye, EyeOff, Grid2X2, RotateCcw } from "lucide-react";
import { HomeButton } from "../../../../components/homepage/HomeControls";
import ResponsiveDialog from "../../../../components/common/ResponsiveDialog";
import StudyTextSizeControl from "../../../../components/study/StudyTextSizeControl";
import Question from "../Question";
import QuestionGrid from "./QuestionGrid";
import { formatTimeLeft } from "../utils/time";

const buttonSize = "!text-sm";
const iconSize = "h-4 w-4 shrink-0";
const saveLabels = {
  save: "Saving answers…",
  pause: "Saving and exiting…",
  submit: "Submitting answers…",
};
const buttonLabels = {
  save: "Retry save",
  pause: "Retry save and exit",
  submit: "Retry submission",
};

export default function ActivePYQAttempt({ session, onExit }) {
  const { attempt, local, busy, error, saveStatus, failedAction, remaining, change, send, load, conflict } = session;
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [hiddenAnswer, setHiddenAnswer] = useState(null);
  const questionHeading = useRef(null);
  const question = attempt.questions[local.index];
  const questionId = String(question._id);
  const count = attempt.questions.length;
  const timed = remaining !== null;
  const paper = attempt.kind === "paper";
  const locked = conflict || local.pendingSubmit || (busy && busy !== "save") || remaining === 0;
  const answerVisible = local.revealed.includes(questionId) && hiddenAnswer !== questionId;
  const answers = useMemo(() => Object.fromEntries(
    attempt.questions.flatMap((item, index) => {
      const answer = local.answers[String(item._id)];
      return answer == null ? [] : [[index, answer]];
    }),
  ), [attempt.questions, local.answers]);
  const answered = Object.keys(answers).length;
  const unanswered = count - answered;

  const jump = useCallback(index => {
    setNavigatorOpen(false);
    setHiddenAnswer(null);
    if (index !== local.index) change({ index });
    requestAnimationFrame(() => {
      questionHeading.current?.focus({ preventScroll: true });
      questionHeading.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }, [change, local.index]);

  useEffect(() => {
    if (locked) {
      setNavigatorOpen(false);
      setConfirming(false);
    }
  }, [locked]);

  async function sendAction(action) {
    try {
      const result = await send(action);
      if (action === "pause" && result?.status === "active") onExit();
    } catch {
      // The session retains the answers and exposes the action for retry.
    }
  }

  function toggleAnswer() {
    if (answerVisible) {
      setHiddenAnswer(questionId);
      return;
    }
    setHiddenAnswer(null);
    if (!local.revealed.includes(questionId)) change({ revealed: [...local.revealed, questionId] });
  }

  const retry = local.pendingSubmit ? "submit" : failedAction;
  const hasProblem = !busy && (error || local.pendingSubmit);
  const status = saveLabels[busy] || (local.pendingSubmit ? "Submission awaiting confirmation" : saveStatus);
  const grid = <QuestionGrid questions={attempt.questions} answers={answers}
    currentQuestionIndex={local.index} onSelectQuestion={jump} />;

  return (
    <div className={pageFrame + " py-5 sm:py-7"}>
      <div className="study-surface min-w-0 space-y-4 sm:space-y-5">
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <h1 className="text-xl font-semibold leading-tight text-us27-brand sm:text-2xl">
              {paper ? [attempt.paperType, attempt.years.join(", ")].filter(Boolean).join(" · ") : attempt.topic || attempt.paperType}
            </h1>
            <p className="mt-1 text-sm text-us27-muted">
              {paper ? "Full paper" : [attempt.paperType, attempt.years.join(", ")].filter(Boolean).join(" · ")}
            </p>
          </div>
          <StudyTextSizeControl />
        </header>

        <div className="top-0 z-10 flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-y border-us27-line bg-white/95 py-1.5 lg:py-2 [@media(min-height:38rem)]:sticky">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 py-1.5 text-sm">
            {timed && (
              <div role="timer" aria-live="off" className={"flex min-w-0 items-center gap-1.5 rounded px-1.5 py-1 font-semibold tabular-nums " +
                (remaining <= 300 ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-us27-brand")}>
                <Clock3 aria-hidden="true" className={iconSize} />
                <span className="sr-only">Time left </span><span>{formatTimeLeft(remaining)}</span>
              </div>
            )}
            <p role="status" className="min-w-0 text-us27-muted [overflow-wrap:anywhere]">{status}</p>
          </div>
          <HomeButton variant="text" className={buttonSize + " lg:hidden"} aria-haspopup="dialog" aria-expanded={navigatorOpen}
            disabled={!!locked} onClick={event => {
              event.currentTarget.focus({ preventScroll: true });
              setNavigatorOpen(true);
            }}>
            <Grid2X2 aria-hidden="true" className={iconSize} /> Questions
            <span className="font-normal tabular-nums">{answered}/{count}</span>
          </HomeButton>
        </div>

        {hasProblem && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900">
            <p className="min-w-0 [overflow-wrap:anywhere]">
              {error || "A submission was interrupted on this device. Retry to confirm your result."}
            </p>
            {conflict ? <HomeButton className={buttonSize} onClick={load}>Load saved version</HomeButton> :
              retry && <HomeButton className={buttonSize} onClick={() => sendAction(retry)}>{buttonLabels[retry]}</HomeButton>}
          </div>
        )}

        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.48fr)] lg:items-start lg:gap-6">
          <section aria-label="Current question" className="min-w-0 rounded-lg border border-us27-line bg-white px-3 py-3 sm:px-5 sm:py-4">
            <p className="mb-2 flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
              <span className="font-semibold text-us27-brand">Question {local.index + 1} of {count}</span>
              <span className="min-w-0 text-xs text-us27-muted [overflow-wrap:anywhere] sm:text-sm">
                {[question.year, paper && question.topicCategory].filter(Boolean).join(" · ")}
              </span>
            </p>

            <fieldset disabled={!!locked} className="min-w-0">
              <legend className="sr-only">Answer and navigate</legend>
              <Question question={question.questionText} options={question.options} selectedOption={local.answers[questionId]}
                headingRef={questionHeading} onSelectOption={answer => change({ answers: { ...local.answers, [questionId]: answer } })} />

              <div className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                <HomeButton variant="text" className={buttonSize} aria-expanded={answerVisible} onClick={toggleAnswer}>
                  {answerVisible ? <EyeOff aria-hidden="true" className={iconSize} /> : <Eye aria-hidden="true" className={iconSize} />}
                  {answerVisible ? "Hide answer" : "Show answer"}
                </HomeButton>
                <HomeButton variant="text" className={buttonSize} disabled={local.answers[questionId] == null}
                  onClick={() => {
                    const next = { ...local.answers };
                    delete next[questionId];
                    change({ answers: next });
                  }}>
                  <RotateCcw aria-hidden="true" className={iconSize} /> Clear answer
                </HomeButton>
              </div>
              {answerVisible && (
                <section aria-label="Answer and explanation" className="mt-2 space-y-1.5 rounded-lg bg-emerald-50 px-3 py-3">
                  <h3 className="text-sm font-semibold text-emerald-900">Correct answer</h3>
                  <p className="study-copy whitespace-pre-line text-sm font-semibold leading-relaxed text-us27-ink [overflow-wrap:anywhere] sm:text-base">{question.correctAnswer}</p>
                  {question.explanation && <p className="study-copy whitespace-pre-line text-sm leading-relaxed text-us27-muted [overflow-wrap:anywhere] sm:text-base">{question.explanation}</p>}
                  <p className="text-xs text-emerald-900">Recorded as revealed in your result.</p>
                </section>
              )}

              <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-us27-line pt-3">
                <HomeButton className={buttonSize} disabled={local.index === 0} onClick={() => jump(local.index - 1)}>
                  <ChevronLeft aria-hidden="true" className={iconSize} /> Previous
                </HomeButton>
                <HomeButton variant="primary" className={buttonSize} disabled={local.index === count - 1} onClick={() => jump(local.index + 1)}>
                  Next <ChevronRight aria-hidden="true" className={iconSize} />
                </HomeButton>
              </div>
            </fieldset>
          </section>

          <aside aria-label="Question navigator" className="hidden min-w-0 rounded-lg bg-slate-100 p-3 lg:block">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 px-1">
              <h2 className="font-semibold text-us27-brand">Question navigator</h2>
              <p className="text-sm font-medium tabular-nums text-us27-muted">{answered}/{count} answered</p>
            </div>
            <fieldset disabled={!!locked} className="min-w-0">
              <legend className="sr-only">Choose a question</legend>
              {grid}
            </fieldset>
          </aside>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-us27-line pt-3">
          <div className="flex min-w-0 flex-wrap gap-2">
            <HomeButton className={buttonSize} disabled={!!busy || !!locked} onClick={() => sendAction("pause")}>Save and exit</HomeButton>
            <HomeButton variant="text" className={buttonSize} disabled={!!busy || !!locked} onClick={event => {
              event.currentTarget.focus({ preventScroll: true });
              setConfirming(true);
            }}>
              {paper ? "Submit paper" : "Submit quiz"}
            </HomeButton>
          </div>
          {timed && <p className="text-xs text-us27-muted sm:text-sm">Save and exit pauses the timer.</p>}
        </div>

        {navigatorOpen && !locked && (
          <ResponsiveDialog title="Question navigator" description={answered + "/" + count + " answered"}
            icon={<Grid2X2 className={iconSize} />} onClose={() => setNavigatorOpen(false)}>
            {grid}
          </ResponsiveDialog>
        )}
        {confirming && !locked && (
          <ResponsiveDialog title={paper ? "Submit this paper?" : "Submit this quiz?"} onClose={() => setConfirming(false)}>
            <p className="text-sm text-us27-muted">{answered} answered · {unanswered} unanswered</p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <HomeButton className={buttonSize} onClick={() => setConfirming(false)}>Keep practising</HomeButton>
              <HomeButton variant="primary" className={buttonSize} disabled={!!busy} onClick={() => {
                setConfirming(false);
                sendAction("submit");
              }}>
                {paper ? "Submit paper" : "Submit quiz"}
              </HomeButton>
            </div>
          </ResponsiveDialog>
        )}
      </div>
    </div>
  );
}

ActivePYQAttempt.propTypes = {
  session: PropTypes.object.isRequired,
  onExit: PropTypes.func.isRequired,
};
