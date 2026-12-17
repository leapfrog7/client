import Loading from "../../../../components/Loading";
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { ArrowRight, Play } from "lucide-react";
import { HomeButton } from "../../../../components/homepage/HomeControls";
import { formatResultDate } from "../utils/resultReview";
import { pyq } from "../pyqApi";

const tones = { active: "text-amber-900", abandoned: "text-us27-muted" };
const statuses = { active: "In progress", abandoned: "Reset" };

function HistoryPage({ kind, paperType, topic, onOpen, refresh = 0 }) {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [resource, setResource] = useState(null);
  const requestKey = page + "/" + retry + "/" + refresh;
  const current = resource?.key === requestKey ? resource : null;
  const data = current?.data || resource?.data;
  const loading = !current;
  const error = current?.error;

  useEffect(() => {
    const abort = new AbortController();
    pyq.get("/attempts", { params: { kind, paperType: paperType || undefined, topic: topic || undefined, page }, signal: abort.signal })
      .then(result => { if (!abort.signal.aborted) setResource({ key: requestKey, data: result }); })
      .catch(error => {
        if (!abort.signal.aborted) setResource({ key: requestKey, error: error.response?.data?.message || "Saved attempts could not be loaded." });
      });
    return () => abort.abort();
  }, [kind, paperType, topic, page, requestKey]);

  return (
    <section id="pyq-attempt-history" tabIndex={-1} aria-labelledby="pyq-attempt-history-title"
      className="min-w-0 scroll-mt-8 rounded-md border-t border-us27-line pt-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-us27-brand">
      <h2 id="pyq-attempt-history-title" className="text-lg font-semibold text-us27-brand sm:text-xl">My PYQ attempts</h2>
      {loading && <Loading label="Loading saved attempts…" variant="inline" />}
      {error && (
        <div role="alert" className="mt-2 flex flex-wrap items-center gap-2 text-sm text-red-800">
          <p>{error}</p>
          <HomeButton className="!text-sm" onClick={() => setRetry(value => value + 1)}>Retry history</HomeButton>
        </div>
      )}
      {!loading && !error && data?.items.length === 0 && (
        <p className="py-3 text-sm text-us27-muted">
          {page > 1 ? "No attempts on this page." : "No saved attempts for this selection."}
        </p>
      )}
      {!!data?.items.length && (
        <ul aria-busy={loading} className="mt-1 divide-y divide-us27-line">
          {data.items.map(attempt => {
            const submitted = attempt.status === "submitted";
            const result = attempt.result;
            const years = attempt.years?.join(", ");
            const title = [attempt.paperType, kind === "topic" && attempt.topic, years].filter(Boolean).join(" · ");
            return (
              <li key={attempt._id} className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                <div className="min-w-0 flex-1 basis-44 [overflow-wrap:anywhere]">
                  <h3 className="text-sm font-semibold text-us27-brand sm:text-base">{title || "PYQ attempt"}</h3>
                  <p className="mt-0.5 text-sm text-us27-muted">{formatResultDate(attempt.submittedAt || attempt.createdAt)}</p>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                  {submitted && result ? (
                    <div className="text-sm tabular-nums">
                      <p className="font-semibold text-us27-brand">Score {Number(result.score).toFixed(2)}</p>
                      <p className="text-us27-muted">{Math.round(result.accuracy)}% accuracy · {result.answered}/{result.total} answered</p>
                    </div>
                  ) : <p className={"text-sm font-semibold " + (tones[attempt.status] || "text-us27-muted")}>{statuses[attempt.status]}</p>}
                  {attempt.status !== "abandoned" && (
                    <HomeButton disabled={loading} variant={submitted ? "secondary" : "primary"} className="!text-sm"
                      onClick={() => onOpen(attempt)}>
                      {submitted ? <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /> : <Play aria-hidden="true" className="h-4 w-4 shrink-0" />}
                      {submitted ? "Review result" : "Resume attempt"}
                    </HomeButton>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {(page > 1 || data?.pages > 1) && (
        <nav aria-label="Saved attempt pages" className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-us27-line pt-2">
          <HomeButton className="!text-sm" disabled={page <= 1 || loading} onClick={() => setPage(value => value - 1)}>Previous</HomeButton>
          {data && !loading && page <= data.pages && <p className="text-sm text-us27-muted">Page {page} of {data.pages}</p>}
          <HomeButton className="!text-sm" disabled={loading || !data || page >= data.pages} onClick={() => setPage(value => value + 1)}>Next</HomeButton>
        </nav>
      )}
    </section>
  );
}

export default function AttemptHistory(props) {
  const { kind, paperType, topic } = props;
  return <HistoryPage key={JSON.stringify([kind, paperType, topic])} {...props} />;
}

AttemptHistory.propTypes = {
  kind: PropTypes.string.isRequired, paperType: PropTypes.string, topic: PropTypes.string,
  onOpen: PropTypes.func.isRequired, refresh: PropTypes.number,
};
HistoryPage.propTypes = AttemptHistory.propTypes;
