import Loading from "../Loading";
import PropTypes from "prop-types";
import { ArrowRight, ClipboardPenLine, ListFilter } from "lucide-react";
import { HomeButton, HomeLink } from "../homepage/HomeControls";
import { studyLinks } from "../homepage/homeLinks";
import { attemptQuery } from "../../pages/quiz/previousYear/pyqApi";
import { PlanPrompt } from "./StudyAreas";
import FullPyqPaperList, { FullPyqProgress } from "./FullPyqPaperList";
import SavedPyqScores from "./SavedPyqScores";

const fullPapersPath = studyLinks[0].path;
const topicsPath = studyLinks[1].path;
const shortcutClass = "!px-2.5 !text-sm !no-underline";

function PyqShortcuts({ topicDraft }) {
  return (
    <nav aria-label="PYQ shortcuts" className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
      {topicDraft && (
        <HomeLink to={topicsPath + "/quiz?" + attemptQuery(topicDraft)} variant="primary" className={shortcutClass}>
          <ClipboardPenLine size={16} aria-hidden="true" className="shrink-0" />
          <span>Resume topic practice{topicDraft.topic && <span className="block text-xs font-normal text-white/90">{topicDraft.topic}</span>}</span>
        </HomeLink>
      )}
      <HomeLink to={topicsPath} variant="secondary" className={shortcutClass}>
        <ListFilter size={16} aria-hidden="true" className="shrink-0" /> Topic-wise PYQs
      </HomeLink>
      <HomeLink to={fullPapersPath} variant="secondary" className={shortcutClass}>
        <span>Browse all papers</span><ArrowRight size={16} aria-hidden="true" className="shrink-0" />
      </HomeLink>
    </nav>
  );
}

export default function PyqArea({ hasAccess, checkingAccess, savedSummary, availability, scoreHistory, scoresBookmark }) {
  const { papers, error, retry, openPaper, openingId, openError } = availability;
  const visible = papers?.filter(paper => !paper.isHidden);
  const active = savedSummary?.active;

  return (
    <div className="min-w-0 space-y-4 text-sm sm:space-y-5 sm:text-base">
      {checkingAccess ? <Loading label="Checking study access…" variant="inline" /> : hasAccess ? (
        <>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
            <FullPyqProgress papers={visible ?? []} />
            <PyqShortcuts topicDraft={active?.kind === "topic" ? active : null} />
          </div>
          {error ? (
            <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-red-800">
              <p>{error}</p><HomeButton onClick={retry}>Retry papers</HomeButton>
            </div>
          ) : !visible ? <Loading label="Loading full papers…" variant="papers" /> :
            visible.length ? (
              <>
                {openError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{openError}</p>}
                <FullPyqPaperList papers={visible} openingId={openingId} onOpen={openPaper}
                  recentAttemptId={active?.kind === "paper" ? active._id : null} />
              </>
            ) : <p className="text-us27-muted">There are no full papers available.</p>}
        </>
      ) : <PlanPrompt>Access an eligible study plan to practise full papers and topic-wise PYQs.</PlanPrompt>}
      <SavedPyqScores history={scoreHistory} focusFromBookmark={scoresBookmark} canReview={hasAccess} />
    </div>
  );
}

PyqShortcuts.propTypes = { topicDraft: PropTypes.object };
PyqArea.propTypes = {
  hasAccess: PropTypes.bool.isRequired, checkingAccess: PropTypes.bool.isRequired,
  savedSummary: PropTypes.object, scoreHistory: PropTypes.object.isRequired, scoresBookmark: PropTypes.bool.isRequired,
  availability: PropTypes.shape({
    papers: PropTypes.array, error: PropTypes.string, retry: PropTypes.func.isRequired,
    openPaper: PropTypes.func.isRequired, openingId: PropTypes.string, openError: PropTypes.string,
  }).isRequired,
};
