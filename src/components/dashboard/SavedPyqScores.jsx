import Loading from "../Loading";
import { useEffect, useRef } from "react";
import { ArrowRight, FileText, ListFilter } from "lucide-react";
import PropTypes from "prop-types";
import { HomeButton, HomeLink } from "../homepage/HomeControls";
import { studyLinks } from "../homepage/homeLinks";
import { attemptQuery } from "../../pages/quiz/previousYear/pyqApi";
import { formatResultDate } from "../../pages/quiz/previousYear/utils/resultReview";

const scoreFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const reviewLinkId = id => "pyq-score-review-" + id;

function reviewPath(item) {
  if (item.review?.kind === "legacy" && item.review.paperId) {
    return studyLinks[0].path + "?savedResult=" + item.review.paperId;
  }
  const kind = item.kind;
  // Older score APIs omitted review metadata. Current attempts still include a question total.
  const current = item.review?.kind === "attempt" ||
    (item.review === undefined && Number.isFinite(item.result?.total) && item.result.total > 0);
  if (!current || !item._id) return null;
  if (kind === "paper") return studyLinks[0].path + "?attempt=" + item._id;
  if (kind === "topic") return studyLinks[1].path + "/quiz?" + attemptQuery({ ...item, years: item.years ?? [] });
  return null;
}

function ScoreRow({ item, canReview, onReview }) {
  const { _id, kind, paperType, topic, years, submittedAt, result } = item;
  const isTopic = kind === "topic";
  const paper = [years?.join(", "), paperType].filter(Boolean).join(" · ");
  const title = (isTopic ? topic : paper) || (isTopic ? "Topic practice" : "Previous-year paper");
  const kindLabel = isTopic ? "Topic-wise practice" : "Full paper";
  const date = formatResultDate(submittedAt);
  const to = reviewPath(item);
  const Icon = isTopic ? ListFilter : FileText;

  return (
    <li className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 px-3 py-3 sm:px-4 sm:py-3.5">
      <div className="flex min-w-0 flex-1 basis-48 items-start gap-2.5 [overflow-wrap:anywhere]">
        <span aria-hidden="true" className="grid size-[32px] shrink-0 place-items-center rounded-md bg-us27-brand/5 text-us27-brand">
          <Icon size={16} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-us27-muted">{kindLabel}</p>
          <h3 className="font-semibold text-us27-brand">{title}</h3>
          {isTopic && paper && <p className="text-xs text-us27-muted sm:text-sm">{paper}</p>}
          {date && <p className="mt-0.5 text-xs text-us27-muted sm:text-sm">Submitted <time dateTime={submittedAt}>{date}</time></p>}
        </div>
      </div>
      <div className="flex w-full min-w-0 max-w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:w-auto">
        <div className="min-w-0 max-w-full tabular-nums [overflow-wrap:anywhere] sm:w-36">
          <p className="font-semibold text-us27-brand">{Number.isFinite(result?.score) ? "Score " + scoreFormat.format(result.score) : "Score unavailable"}</p>
          {Number.isFinite(result?.correct) && Number.isFinite(result?.wrong) && (
            <p className="text-xs text-us27-muted sm:text-sm">{result.correct} correct · {result.wrong} incorrect</p>
          )}
        </div>
        <div className="flex min-w-0 max-w-full justify-end sm:w-36">
          {canReview && to ? (
            <HomeLink id={reviewLinkId(_id)} to={to} state={{ fromSavedPyqScores: true }}
              className="!px-2.5 !text-sm !no-underline" onClick={event => onReview(event, _id)}>
              <span>Review result<span className="sr-only"> · {title}{date && ", " + date}</span></span>
              <ArrowRight size={15} aria-hidden="true" className="shrink-0" />
            </HomeLink>
          ) : !to && <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-us27-muted">Score only</span>}
        </div>
      </div>
    </li>
  );
}

export default function SavedPyqScores({ history, focusFromBookmark, canReview }) {
  const anchor = useRef(null);
  const paging = useRef(false);
  const { page, pages, result, error, loading, onPage, onRetry, onReview, returnedRowId } = history;

  useEffect(() => {
    if (!focusFromBookmark || returnedRowId) return;
    const frame = requestAnimationFrame(() => {
      anchor.current?.scrollIntoView({ block: "start", behavior: "instant" });
      anchor.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusFromBookmark, returnedRowId]);

  useEffect(() => {
    if (loading || (!returnedRowId && !paging.current)) return;
    const frame = requestAnimationFrame(() => {
      paging.current = false;
      const target = (returnedRowId && document.getElementById(reviewLinkId(returnedRowId))) || anchor.current;
      target?.scrollIntoView({ block: target === anchor.current ? "start" : "center", behavior: "instant" });
      target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [loading, page, returnedRowId]);

  function changePage(nextPage) {
    paging.current = true;
    onPage(nextPage);
  }

  return (
    <section id="pyq-scores" aria-labelledby="pyq-scores-heading" ref={anchor} tabIndex={-1}
      className="min-w-0 scroll-mt-20 space-y-2.5 rounded-md border-t border-us27-line pt-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-us27-brand">
      <h2 id="pyq-scores-heading" className="text-base font-semibold text-us27-brand sm:text-lg">Saved PYQ scores</h2>
      {loading && <Loading label="Loading your scores…" variant="inline" />}
      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-red-800">
          <p>{error}</p><HomeButton onClick={onRetry}>Retry scores</HomeButton>
        </div>
      )}
      {result && !result.items.length && <p className="text-us27-muted">{page === 1 ? "Your submitted PYQ scores will appear here." : "No saved scores on this page."}</p>}
      {!!result?.items.length && (
        <ul className="min-w-0 divide-y divide-us27-line rounded-lg border border-us27-line bg-white">
          {result.items.map(item => <ScoreRow key={item._id} item={item} canReview={canReview} onReview={onReview} />)}
        </ul>
      )}
      {(page > 1 || pages > 1) && (
        <nav aria-label="PYQ score pages" className="flex flex-wrap items-center justify-between gap-2 pt-1 text-us27-muted">
          <HomeButton disabled={page <= 1 || loading} onClick={() => changePage(page - 1)}>Previous</HomeButton>
          {result && page <= result.pages && <span className="text-sm tabular-nums">Page {page} of {result.pages}</span>}
          <HomeButton disabled={!result || page >= result.pages} onClick={() => changePage(page + 1)}>Next</HomeButton>
        </nav>
      )}
    </section>
  );
}

ScoreRow.propTypes = { item: PropTypes.object.isRequired, canReview: PropTypes.bool.isRequired, onReview: PropTypes.func.isRequired };
SavedPyqScores.propTypes = {
  history: PropTypes.shape({
    page: PropTypes.number.isRequired, pages: PropTypes.number, result: PropTypes.object, error: PropTypes.string,
    loading: PropTypes.bool.isRequired, onPage: PropTypes.func.isRequired, onRetry: PropTypes.func.isRequired,
    onReview: PropTypes.func.isRequired, returnedRowId: PropTypes.string,
  }).isRequired,
  focusFromBookmark: PropTypes.bool.isRequired, canReview: PropTypes.bool.isRequired,
};
