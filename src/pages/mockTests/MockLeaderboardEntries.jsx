import PropTypes from "prop-types";
import { FiChevronDown } from "react-icons/fi";
import { focus } from "../../components/navigation/ui";
import { formatMockDateTime } from "../../util/mockSchedule";
import { formatAccuracy, formatDuration, formatScore } from "../Admin/mocks/mockFormatters";

const columns = "grid min-w-0 grid-cols-[minmax(0,0.8fr)_minmax(0,2.5fr)_minmax(0,1fr)_1em] items-center gap-2 px-2.5 [overflow-wrap:anywhere] sm:grid-cols-[minmax(3.5rem,0.75fr)_minmax(0,4fr)_minmax(4.5rem,1fr)_1em] sm:gap-4 sm:px-4";
const rankTones = {
  1: "bg-amber-100 text-amber-950",
  2: "bg-us27-brand/10 text-us27-brand",
  3: "bg-emerald-50 text-emerald-900",
};

const entryShape = PropTypes.shape({
  rank: PropTypes.number.isRequired,
  username: PropTypes.string.isRequired,
  score: PropTypes.number,
  correctCount: PropTypes.number,
  wrongCount: PropTypes.number,
  unattemptedCount: PropTypes.number,
  accuracy: PropTypes.number,
  mobileMasked: PropTypes.string,
  usedSeconds: PropTypes.number,
  submittedAt: PropTypes.string,
});

function EntryDetails({ entry }) {
  const details = [
    ["Correct", entry.correctCount],
    ["Incorrect", entry.wrongCount],
    ["Unanswered", entry.unattemptedCount],
    ["Accuracy", entry.accuracy == null ? null : formatAccuracy(entry.accuracy)],
    ["Time used (min:sec)", entry.usedSeconds == null ? null : formatDuration(entry.usedSeconds)],
    ["Submitted", entry.submittedAt ? (
      <time dateTime={entry.submittedAt}>{formatMockDateTime(entry.submittedAt)}</time>
    ) : null],
    ["Masked mobile", entry.mobileMasked],
  ];

  return (
    <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 bg-slate-50 px-3 py-3 text-sm [overflow-wrap:anywhere] sm:grid-cols-4 sm:px-4">
      {details.filter(([, value]) => value != null && value !== "").map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-us27-muted">{label}</dt>
          <dd className="mt-0.5 font-medium tabular-nums text-us27-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

EntryDetails.propTypes = { entry: entryShape.isRequired };

export default function MockLeaderboardEntries({ entries }) {
  return (
    <div className="rounded-lg border border-us27-line">
      <div aria-hidden="true" className={columns + " rounded-t-lg bg-slate-50 py-2 text-xs font-semibold text-us27-muted sm:text-sm"}>
        <span>Rank</span>
        <span>Participant</span>
        <span className="text-right">Score</span>
      </div>
      <ul aria-label="Ranked participants" role="list" className="divide-y divide-us27-line border-t border-us27-line">
        {entries.map(entry => (
          <li key={entry.rank + ":" + entry.username + ":" + entry.submittedAt} className="min-w-0">
            <details className="group">
              <summary className={columns + " min-h-12 cursor-pointer list-none rounded-sm py-2.5 hover:bg-slate-50 [&::-webkit-details-marker]:hidden " + focus}>
                <span className={"w-fit max-w-full rounded-md px-1.5 py-0.5 text-sm font-semibold tabular-nums " + (rankTones[entry.rank] || "text-us27-muted")}>
                  <span className="sr-only">Rank </span>{entry.rank}
                </span>
                <span className="font-semibold text-us27-ink">{entry.username}</span>
                <span className="text-right font-semibold tabular-nums text-us27-brand">
                  <span className="sr-only">Score </span>{formatScore(entry.score)}
                </span>
                <FiChevronDown aria-hidden="true" className="h-[1em] w-[1em] text-us27-muted motion-safe:transition-transform group-open:rotate-180" />
              </summary>
              <EntryDetails entry={entry} />
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

MockLeaderboardEntries.propTypes = { entries: PropTypes.arrayOf(entryShape).isRequired };
