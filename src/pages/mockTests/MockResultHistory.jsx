import { useState } from "react";
import PropTypes from "prop-types";
import { HomeLink } from "../../components/homepage/HomeControls";
import { focus } from "../../components/navigation/ui";
import { formatMockDateTime } from "../../util/mockSchedule";
import { getAttemptStatusLabel } from "../Admin/mocks/mockFormatters";
import { getResultMarks, groupMockResults, summarizeMockResults } from "./mockResultSummary";

const marksFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const percentageFormat = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 1 });

function formatPercentage(value) {
  return value === null ? "—" : percentageFormat.format(value);
}

function AttemptRow({ result }) {
  const marks = getResultMarks(result);
  const isResult = result.isFinal || result.submissionPending;
  const showPending = !result.scoreAvailable && ["submitted", "auto_submitted"].includes(result.status);
  const action = result.isFinal ? "View Result" : result.submissionPending ? "Check submission" : "Resume attempt";

  return (
    <li className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-3.5 py-3 sm:px-5">
      <div className="min-w-0 flex-1 basis-48 space-y-0.5 [overflow-wrap:anywhere]">
        <h3 className="text-base font-semibold text-us27-brand">{result.mockTest?.title || "Mock test"}</h3>
        <p className="flex flex-wrap gap-x-2 text-sm text-us27-muted">
          <span>{getAttemptStatusLabel(result.status)}</span>
          {result.submittedAt && <time dateTime={result.submittedAt}>{formatMockDateTime(result.submittedAt)}</time>}
        </p>
        {result.submissionPending && !result.isFinal && <p className="text-sm text-us27-muted">Submission pending</p>}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
        {marks && (
          <p className="font-semibold tabular-nums text-us27-brand [overflow-wrap:anywhere]">
            {marksFormat.format(marks.earned)}
            {marks.maximum !== null && " / " + marksFormat.format(marks.maximum)} marks
          </p>
        )}
        {showPending && <p className="text-sm font-medium text-amber-900">Score pending</p>}
        <HomeLink to={"/mock-tests/" + (isResult ? "result/" : "attempt/") + result.attemptId} className="no-underline">
          {action}
        </HomeLink>
      </div>
    </li>
  );
}

export default function MockResultHistory({ results }) {
  const [year, setYear] = useState("");
  const groups = groupMockResults(results);
  if (!groups.length) {
    return <p className="rounded-lg bg-slate-50 p-4 text-us27-muted">No attempts found for this participant.</p>;
  }

  const current = groups.find(group => group.id === year) ?? groups[0];
  const summary = summarizeMockResults(current.results);
  const stats = [
    ["Mocks submitted", summary.submitted],
    ["Average score", formatPercentage(summary.average)],
    ["Best score", formatPercentage(summary.best)],
  ];

  return (
    <section aria-labelledby="mock-result-history" className="min-w-0 space-y-3">
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <h2 id="mock-result-history" className="text-lg font-semibold text-us27-brand sm:text-xl">Result history</h2>
        <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-sm font-medium text-us27-muted">
          LDCE year
          <select value={current.id} onChange={event => setYear(event.target.value)}
            className={"min-h-11 min-w-0 max-w-full rounded-md border border-us27-line bg-white px-3 text-sm font-semibold text-us27-brand sm:text-base " + focus}>
            {groups.map(group => <option key={group.id} value={group.id}>{group.label}</option>)}
          </select>
        </label>
      </header>

      <div className="rounded-lg bg-us27-brand/5 px-3.5 py-3.5 sm:px-5">
        <dl aria-label={current.label + " summary"} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,5rem),1fr))] gap-x-3 gap-y-3">
          {stats.map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col justify-between [overflow-wrap:anywhere]">
              <dt className="text-sm font-medium text-us27-muted">{label}</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums text-us27-brand sm:text-xl">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm leading-snug text-us27-muted">
          Average and best use released scores as a percentage of each paper’s marks. History covers up to your 200 most recent attempts.
        </p>
      </div>

      <ul aria-label={current.label + " attempts"} className="divide-y divide-us27-line rounded-lg border border-us27-line bg-white">
        {current.results.map(result => <AttemptRow key={result.attemptId} result={result} />)}
      </ul>
    </section>
  );
}

const resultType = PropTypes.shape({
  attemptId: PropTypes.string.isRequired,
  status: PropTypes.string,
  isFinal: PropTypes.bool,
  submissionPending: PropTypes.bool,
  scoreAvailable: PropTypes.bool,
  submittedAt: PropTypes.string,
  mockTest: PropTypes.object,
});

AttemptRow.propTypes = { result: resultType.isRequired };
MockResultHistory.propTypes = { results: PropTypes.arrayOf(resultType).isRequired };
