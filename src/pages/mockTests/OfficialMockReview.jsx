import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { BookOpen, Download } from "lucide-react";
import { HomeButton } from "../../components/homepage/HomeControls";
import { currentToken } from "../../auth/session";
import MockAnswerReview from "./MockAnswerReview";
import { getOfficialMockReview } from "./mockPublicApi";
import { getMockMaximumMarks } from "./mockResultSummary";
import { downloadMockReviewPdf } from "./downloadMockReviewPdf";

export default function OfficialMockReview({ attemptId, attempt, test, token }) {
  const [request, setRequest] = useState(0);
  const [review, setReview] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    getOfficialMockReview(attemptId, token, controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setReview({ request, entries: data?.review ?? [] });
    }).catch(error => {
      if (!controller.signal.aborted) setReview({ request, error: error.message });
    });
    return () => controller.abort();
  }, [attemptId, token, request]);

  const result = review?.request === request ? review : null;
  const loading = Boolean(request && !result);
  async function download() {
    setDownloading(true);
    setDownloadError("");
    try {
      const { data } = await getOfficialMockReview(attemptId, token);
      if (currentToken() !== token) return;
      if (!data?.review?.length) throw new Error("There are no saved questions to download for this attempt.");
      await downloadMockReviewPdf({ entries: data.review, score: attempt.score, caption: test.title || "Mock test",
        submittedAt: attempt.submittedAt, documentTitle: "Undersigned — Official mock review",
        filename: "Undersigned-mock-review-" + attemptId + ".pdf", maxScore: getMockMaximumMarks(test) ?? undefined });
    } catch (error) {
      if (currentToken() === token) {
        if (error.status === 403) setReview({ request, error: error.message });
        else setDownloadError(error.message || "The PDF could not be downloaded. Please try again.");
      }
    } finally { setDownloading(false); }
  }

  return (
    <section aria-label="Official attempt review" className="space-y-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {!result?.entries && <HomeButton variant="primary" disabled={loading} onClick={() => setRequest(value => value + 1)}>
          <BookOpen size={16} aria-hidden="true" /> {loading ? "Loading review…" : result?.error ? "Retry review" : "Review my answers"}
        </HomeButton>}
        {!!result?.entries?.length && <HomeButton variant="text" onClick={download} disabled={downloading}>
          <Download size={16} aria-hidden="true" /> {downloading ? "Preparing PDF…" : "Download review PDF"}
        </HomeButton>}
      </div>
      {result?.error && <p role="alert" className="text-sm text-amber-950">{result.error}</p>}
      {downloadError && <p role="alert" className="text-sm text-rose-800">{downloadError}</p>}
      {result?.entries && <MockAnswerReview entries={result.entries} showResponses />}
    </section>
  );
}

OfficialMockReview.propTypes = { attemptId: PropTypes.string.isRequired, attempt: PropTypes.object.isRequired,
  test: PropTypes.object.isRequired, token: PropTypes.string.isRequired };
