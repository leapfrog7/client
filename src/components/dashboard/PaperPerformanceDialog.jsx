import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChartNoAxesColumnIncreasing, Minus } from "lucide-react";
import PropTypes from "prop-types";
import ResponsiveDialog from "../common/ResponsiveDialog";
import { HomeButton } from "../homepage/HomeControls";
import { pyq } from "../../pages/quiz/previousYear/pyqApi";
import { formatResultDate } from "../../pages/quiz/previousYear/utils/resultReview";
import PaperTopicBreakdown from "./PaperTopicBreakdown";
import { latestPaperTopicBreakdown } from "./latestPaperTopicBreakdown";

const marks = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const tone = {
  up: "text-emerald-800", down: "text-rose-800", even: "text-us27-muted",
};

function Score({ label, entry, highlight = false }) {
  const date = formatResultDate(entry?.submittedAt);
  return (
    <div className={"min-w-0 space-y-0.5 rounded-lg p-3 [overflow-wrap:anywhere] " + (highlight ? "bg-us27-accent/20" : "bg-slate-50")}>
      <dt className="text-sm font-medium text-us27-muted">{label}</dt>
      <dd className="text-lg font-bold tabular-nums text-us27-brand">{Number.isFinite(entry?.score) ? marks.format(entry.score) + " marks" : "—"}</dd>
      {date && <dd className="text-xs text-us27-muted"><time dateTime={entry.submittedAt}>{date}</time></dd>}
    </div>
  );
}

function ScoreChange({ latest, previous, comparableAttempts }) {
  const change = Number((latest.score - previous.score).toFixed(2));
  const direction = change > 0 ? "up" : change < 0 ? "down" : "even";
  const Icon = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;
  return (
    <div className="min-w-0 rounded-lg border border-us27-line px-3 py-2.5 [overflow-wrap:anywhere]">
      <dt className="text-sm font-medium text-us27-muted">Change from previous comparable attempt</dt>
      <dd className={"mt-1 flex min-w-0 items-center gap-1.5 font-semibold tabular-nums " + tone[direction]}>
        <Icon size={16} aria-hidden="true" className="shrink-0" />
        <span>{change === 0 ? "No change" : (change > 0 ? "+" : "−") + marks.format(Math.abs(change)) + " marks"}</span>
      </dd>
      <dd className="mt-0.5 text-xs text-us27-muted">Previous score {marks.format(previous.score)} marks · {formatResultDate(previous.submittedAt)}</dd>
      <dd className="mt-1 text-xs text-us27-muted">Based on {comparableAttempts} attempts with the same questions and marking scheme.</dd>
    </div>
  );
}

export default function PaperPerformanceDialog({ paper, cache, onClose }) {
  const paperId = paper._id;
  const [summary, setSummary] = useState(() => cache.get(paperId));
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (cache.has(paperId)) return;
    const controller = new AbortController();
    const { signal } = controller;
    pyq.get("/papers/" + paperId + "/performance", { signal })
      .catch(async error => {
        if (signal.aborted || ![404, 501].includes(error.response?.status)) throw error;
        return latestPaperTopicBreakdown(paper, signal);
      })
      .then(data => {
        if (controller.signal.aborted) return;
        cache.set(paperId, data);
        setSummary(data);
      })
      .catch(() => {
        if (!signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [cache, paper, paperId, retry]);

  return (
    <ResponsiveDialog wide title="Paper performance" description={paper.year + " · " + paper.paperType}
      icon={<ChartNoAxesColumnIncreasing size={19} />} onClose={onClose}>
      {!summary && !error && <p role="status" className="text-sm text-us27-muted">Loading paper performance…</p>}
      {error && (
        <div className="space-y-3">
          {Number.isFinite(paper.latestResultSummary?.score) && <dl><Score label="Latest score" entry={paper.latestResultSummary} highlight /></dl>}
          <p role="status" className="text-sm text-us27-muted">Couldn’t load paper performance.</p>
          <HomeButton onClick={() => { setError(null); setRetry(value => value + 1); }}>Retry</HomeButton>
        </div>
      )}
      {summary && (summary.latest ? (
        <div className="space-y-3 motion-safe:animate-fade-in motion-safe:[animation-duration:220ms]">
          <dl className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
            <Score label="Latest score" entry={summary.latest} highlight />
            {!summary.latestOnly && <Score label="Best comparable score" entry={summary.best} />}
          </dl>
          {summary.previous && <dl><ScoreChange latest={summary.latest} previous={summary.previous} comparableAttempts={summary.comparableAttempts} /></dl>}
          <PaperTopicBreakdown topics={summary.topics ?? []} topicSource={summary.topicSource} skippedTopicQuestions={summary.skippedTopicQuestions} />
          {!summary.previous && <p className="text-xs text-us27-muted">{summary.latestOnly ?
            "This preview shows the latest saved attempt. Topic changes require comparable attempt data from the updated backend." :
            "Changes become available after two saved attempts with the same questions and marking scheme."}</p>}
        </div>
      ) : <p className="text-sm text-us27-muted">Your performance will appear here after you submit this paper.</p>)}
    </ResponsiveDialog>
  );
}

const scoreShape = PropTypes.shape({ score: PropTypes.number.isRequired, submittedAt: PropTypes.string });
Score.propTypes = { label: PropTypes.string.isRequired, entry: scoreShape, highlight: PropTypes.bool };
ScoreChange.propTypes = { latest: scoreShape.isRequired, previous: scoreShape.isRequired, comparableAttempts: PropTypes.number.isRequired };
PaperPerformanceDialog.propTypes = { paper: PropTypes.object.isRequired, cache: PropTypes.instanceOf(Map).isRequired, onClose: PropTypes.func.isRequired };
