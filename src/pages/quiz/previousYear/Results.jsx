import { pageFrame } from "../../../components/layout/pageFrame";
import { useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { ArrowLeft, FileDown, Printer } from "lucide-react";
import { HomeButton } from "../../../components/homepage/HomeControls";
import StudyTextSizeControl from "../../../components/study/StudyTextSizeControl";
import ResultAnswerReview from "./components/ResultAnswerReview";
import PaperPrintResult from "./components/PaperPrintResult";
import usePYQExport from "./hooks/usePYQExport";
import { formatResultDate, formatResultTime, isAnswered } from "./utils/resultReview";

const FULL_DURATION = 2 * 60 * 60;
const PAGE_SIZE = 12;
const EMPTY = Object.freeze([]);
const controlSize = "!text-sm";

export default function Results({
  questions, evaluatedResponses, score = 0, remainingTime, usedSeconds, durationSeconds = FULL_DURATION,
  resultKind = "paper", exportPath, contextCaption = "", submittedAt, assistedCount = 0,
  onGoHome, fromSavedScores = false, onRetryWrong, onRetryUnanswered, retryAction = "", retryError = "",
}) {
  const safeQuestions = Array.isArray(questions) ? questions : EMPTY;
  const safeResponses = Array.isArray(evaluatedResponses) ? evaluatedResponses : EMPTY;
  const timeTaken = usedSeconds === undefined
    ? Math.max(0, durationSeconds - (remainingTime ?? FULL_DURATION))
    : usedSeconds;
  const submittedDate = formatResultDate(submittedAt);
  const exportAccess = usePYQExport(exportPath);
  const exportBusy = useRef(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [printing, setPrinting] = useState(false);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(() => new Set());
  const paper = resultKind === "paper";

  const responses = useMemo(() => {
    const byId = new Map(safeResponses.map(response => [String(response?.questionId), response]));
    return safeQuestions.map((question, index) => {
      const id = String(question?._id);
      return { questionId: id, ...byId.get(id), __index: index };
    });
  }, [safeQuestions, safeResponses]);
  const buckets = useMemo(() => {
    const groups = { all: responses, correct: [], wrong: [], unanswered: [] };
    for (const response of responses) {
      const group = !isAnswered(response) ? "unanswered" : response.isCorrect ? "correct" : "wrong";
      groups[group].push(response);
    }
    return groups;
  }, [responses]);
  const counts = { correct: buckets.correct.length, wrong: buckets.wrong.length, unanswered: buckets.unanswered.length };
  const answered = counts.correct + counts.wrong;
  const accuracy = answered ? Math.round(counts.correct * 100 / answered) : 0;
  const shortlist = buckets[filter];
  const pages = Math.max(1, Math.ceil(shortlist.length / PAGE_SIZE));
  const visible = shortlist.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleExpanded(index, open) {
    setExpanded(previous => {
      if (previous.has(index) === open) return previous;
      const next = new Set(previous);
      if (open) next.add(index);
      else next.delete(index);
      return next;
    });
  }

  function changePage(number) {
    setPage(number);
    requestAnimationFrame(() => {
      const heading = document.getElementById("pyq-answer-review");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  async function exportResult() {
    if (exportBusy.current) return;
    exportBusy.current = true;
    setExporting(true);
    setExportError("");
    try {
      const saved = await exportAccess.authorize();
      if (paper) {
        setPrinting(true);
        await new Promise(resolve => setTimeout(resolve, 250));
        window.print();
        await new Promise(resolve => setTimeout(resolve, 300));
      } else {
        const { downloadAttemptPDF } = await import("./utils/attemptPDF");
        await downloadAttemptPDF({ questions: saved.questions, evaluatedResponses: saved.result.evaluatedResponses, score: saved.result.score,
          caption: [saved.paperType, saved.topic || "Full paper", saved.years.join(", ")].join(" · "), submittedAt: saved.submittedAt,
          attemptId: saved._id, assistedCount: saved.revealed.length });
      }
    } catch (error) {
      setExportError(error?.response?.data?.message || error.message || (paper ? "Printing could not be prepared." : "PDF could not be prepared."));
    } finally {
      setPrinting(false);
      setExporting(false);
      exportBusy.current = false;
    }
  }

  return (
    <>
      <div className={pageFrame + " py-5 sm:py-8" + (printing ? " print:hidden" : "")}>
        <div className="study-surface min-w-0 space-y-4 sm:space-y-5">
          <header className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">Quiz Results</h1>
              {contextCaption && <p className="mt-1 text-sm font-semibold text-us27-ink">{contextCaption}</p>}
              {submittedDate && <p className="mt-0.5 text-sm text-us27-muted">{submittedDate}</p>}
            </div>
            <StudyTextSizeControl />
          </header>

          <section aria-label="Score summary" className="rounded-lg bg-slate-100 px-3 py-3 sm:px-4">
            <dl className="grid grid-cols-2 gap-2 divide-x divide-us27-line">
              <div className="min-w-0">
                <dt className="text-sm font-semibold text-us27-muted">Score</dt>
                <dd className="mt-0.5 text-2xl font-semibold tabular-nums text-us27-brand [overflow-wrap:anywhere]">{Number(score || 0).toFixed(2)}</dd>
                <dd className="mt-0.5 text-xs text-us27-muted sm:text-sm">+1.25 correct · −0.33 incorrect</dd>
              </div>
              <div className="min-w-0 pl-2 sm:pl-4">
                <dt className="text-sm font-semibold text-us27-muted">Accuracy</dt>
                <dd className="mt-0.5 text-2xl font-semibold tabular-nums text-us27-brand [overflow-wrap:anywhere]">{accuracy}%</dd>
                <dd className="mt-0.5 text-xs text-us27-muted sm:text-sm">{counts.correct} correct of {answered} answered</dd>
              </div>
            </dl>
            <ul aria-label="Question outcomes" className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-us27-line pt-2 text-sm font-semibold tabular-nums">
              <li className="text-emerald-900">{counts.correct} correct</li>
              <li className="text-rose-900">{counts.wrong} incorrect</li>
              <li className="text-us27-muted">{counts.unanswered} unanswered</li>
            </ul>
            <p className="mt-1 text-sm text-us27-muted">
              {timeTaken == null ? "Time unavailable for this result" : (durationSeconds ? "Time used " : "Practice time ") + formatResultTime(timeTaken)}
            </p>
            {assistedCount > 0 && <p className="mt-1 text-sm text-amber-900">Answers revealed during practice · {assistedCount}</p>}
          </section>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <HomeButton className={controlSize} onClick={onGoHome}>
                <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" /> {fromSavedScores ? "Back to saved scores" : "Back to PYQs"}
              </HomeButton>
              {exportAccess.canExport && (
                <HomeButton variant="text" className={controlSize} onClick={exportResult} disabled={exporting}>
                  {paper ? <Printer aria-hidden="true" className="h-4 w-4 shrink-0" /> : <FileDown aria-hidden="true" className="h-4 w-4 shrink-0" />}
                  {exporting ? (paper ? "Preparing print…" : "Preparing PDF…") : paper ? "Save/Print Results" : "Download attempt PDF"}
                </HomeButton>
              )}
            </div>
            {exportAccess.denied && <p className="text-sm text-us27-muted">Paid members can {paper ? "print and save paper results" : "download the attempt PDF"}. Review your answers below.</p>}
            {exportAccess.accessError && (
              <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-red-800">
                <p>{exportAccess.accessError}</p>
                <HomeButton className={controlSize} onClick={exportAccess.refresh}>Retry download access</HomeButton>
              </div>
            )}
            {exportError && <p role="alert" className="text-sm text-red-800">{exportError}</p>}
          </div>

          <ResultAnswerReview responses={responses} questions={safeQuestions} counts={counts} filter={filter}
            visibleRows={visible} page={page} pages={pages} onPage={changePage}
            expandedRows={expanded} onToggle={toggleExpanded}
            onChangeFilter={value => { setFilter(value); setPage(1); }} />

          {(onRetryWrong || onRetryUnanswered) && (
            <section aria-label="Practise questions again" className="space-y-2 border-t border-us27-line pt-3">
              <div className="flex flex-wrap gap-2">
                {onRetryWrong && <HomeButton className={controlSize} disabled={!!retryAction} onClick={onRetryWrong}>
                  {retryAction === "wrong" ? "Opening practice…" : "Retry incorrect questions"}
                </HomeButton>}
                {onRetryUnanswered && <HomeButton className={controlSize} disabled={!!retryAction} onClick={onRetryUnanswered}>
                  {retryAction === "unanswered" ? "Opening practice…" : "Practice unanswered questions"}
                </HomeButton>}
              </div>
              {retryError && <p role="alert" className="text-sm text-red-800">{retryError}</p>}
            </section>
          )}
        </div>
      </div>
      {printing && (
        <div className="hidden print:block"><PaperPrintResult safeQuestions={safeQuestions} fullResponses={responses} filtered={shortlist}
          {...counts} attempted={answered} accuracy={accuracy} contextCaption={contextCaption} score={score}
          timeTaken={timeTaken} durationSeconds={durationSeconds} assistedCount={assistedCount}
          canRetryWrong={!!onRetryWrong} canRetryUnanswered={!!onRetryUnanswered}
          filter={filter} page={page} totalPages={pages} expanded={expanded} /></div>
      )}
    </>
  );
}

Results.propTypes = {
  resultKind: PropTypes.string, exportPath: PropTypes.string, contextCaption: PropTypes.string, submittedAt: PropTypes.string,
  assistedCount: PropTypes.number, usedSeconds: PropTypes.number, durationSeconds: PropTypes.number,
  onRetryWrong: PropTypes.func, onRetryUnanswered: PropTypes.func, retryAction: PropTypes.string, retryError: PropTypes.string,
  questions: PropTypes.array, evaluatedResponses: PropTypes.array, score: PropTypes.number, remainingTime: PropTypes.number,
  onGoHome: PropTypes.func.isRequired, fromSavedScores: PropTypes.bool,
};
