import PropTypes from "prop-types";
import { FiArchive, FiCalendar, FiClock, FiList, FiPlayCircle } from "react-icons/fi";
import { HomeLink } from "../../components/homepage/HomeControls";
import { formatMockDateTime } from "../../util/mockSchedule";

const sections = [
  {
    status: "active", heading: "Open now", timestamp: "endAt", direction: 1,
    Icon: FiPlayCircle, headingTone: "text-emerald-800", panelTone: "bg-emerald-50",
  },
  {
    status: "upcoming", heading: "Upcoming", timestamp: "startAt", direction: 1,
    Icon: FiCalendar, headingTone: "text-amber-900", panelTone: "bg-amber-50",
  },
  {
    status: "closed", heading: "Closed mocks", timestamp: "endAt", direction: -1,
    Icon: FiArchive, headingTone: "text-slate-700", panelTone: "bg-slate-100/80",
  },
];
const marks = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 4 });

function TestWindow({ test }) {
  const status = test.computedStatus;
  return (
    <dl className="flex min-w-0 flex-wrap gap-x-5 gap-y-2.5">
      {status === "upcoming" && <DateLine label="Opens" value={test.startAt} />}
      <DateLine label={status === "closed" ? "Closed" : "Closes"} value={test.endAt} />
    </dl>
  );
}

function DateLine({ label, value }) {
  return (
    <div className="relative min-w-0 flex-1 basis-36 space-y-0.5 pl-6 [overflow-wrap:anywhere]">
      <dt className="font-medium text-us27-muted">
        <FiCalendar aria-hidden="true" className="absolute left-0 top-0.5 h-4 w-4 text-us27-brand" />
        {label}
      </dt>
      <dd className="font-semibold tabular-nums text-us27-brand">
        <time dateTime={value}>{formatMockDateTime(value)}</time>
      </dd>
    </div>
  );
}

function MockRow({ test, panelTone, canReview }) {
  const status = test.computedStatus;
  const basePath = "/mock-tests/" + test._id;
  const isOpen = status === "active";
  return (
    <li className="grid min-w-0 rounded-xl border border-us27-line bg-white md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-1 px-3.5 py-3 sm:px-5 sm:py-4 [overflow-wrap:anywhere]">
        <h3 className="text-base font-semibold leading-snug text-us27-brand sm:text-lg">{test.title || "Mock test"}</h3>
        {test.examName && <p className="text-us27-muted">{test.examName}</p>}
        {test.description && <p className="max-w-prose text-us27-muted">{test.description}</p>}
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 font-medium text-us27-brand">
          <span className="inline-flex min-w-0 items-start gap-1.5">
            <FiList aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{test.totalQuestions ?? 40} questions</span>
          </span>
          <span className="inline-flex min-w-0 items-start gap-1.5">
            <FiClock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{test.durationMinutes ?? 30} min</span>
          </span>
        </div>
        <p className="text-us27-muted">+{marks.format(test.correctMarks ?? 1.25)} correct · −{marks.format(test.negativeMarks ?? 0.4167)} incorrect</p>
      </div>

      <div className={"flex min-w-0 flex-col justify-center gap-3 rounded-b-xl border-t border-us27-line/70 px-3.5 py-3 sm:px-5 sm:py-4 md:rounded-bl-none md:rounded-tr-xl md:border-l md:border-t-0 " +
        panelTone}>
        <TestWindow test={test} />
        {isOpen && (
          <div>
            <HomeLink to={basePath + "/start"} variant="primary" className="no-underline">
              <FiPlayCircle aria-hidden="true" className="h-4 w-4 shrink-0" /> Start or resume
            </HomeLink>
          </div>
        )}
        {status === "closed" && (
          <div role="group" aria-label={"Actions for " + (test.title || "mock test")} className="flex min-w-0 flex-wrap gap-2">
            {canReview && <>
              <HomeLink to={basePath + "/review?mode=practice"} variant="primary" className="no-underline">
                <FiPlayCircle aria-hidden="true" className="h-4 w-4 shrink-0" /> Take as practice
              </HomeLink>
              <HomeLink to={basePath + "/review"} variant="secondary" className="no-underline">View paper</HomeLink>
            </>}
            <HomeLink to="/mock-tests/results" variant="secondary" className="no-underline">View my score</HomeLink>
            {test.showLeaderboardAfterEnd !== false && (
              <HomeLink to={basePath + "/leaderboard"} variant="secondary" className="no-underline">Leaderboard</HomeLink>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default function PublishedMockList({ tests, canReview }) {
  const groups = sections.map(section => ({
    ...section,
    entries: tests.filter(test => test.computedStatus === section.status).sort((a, b) =>
      section.direction * (Date.parse(a[section.timestamp]) - Date.parse(b[section.timestamp])),
    ),
  })).filter(group => group.entries.length > 0);

  if (!groups.length) return <p className="rounded-lg bg-slate-50 p-3 text-us27-muted">There are no mock tests published at the moment.</p>;

  return (
    <div className="space-y-4 sm:space-y-5">
      {!groups.some(group => group.status !== "closed") && <p className="text-us27-muted">There are no mocks open or scheduled.</p>}
      {groups.map(({ status, heading, Icon, headingTone, panelTone, entries }) => (
        <section key={status} aria-labelledby={"mock-list-" + status} className="min-w-0">
          <h2 id={"mock-list-" + status} className={"mb-2 flex items-center gap-2 font-semibold " + headingTone}>
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            {heading}
          </h2>
          <ul className="space-y-2.5">
            {entries.map(test => <MockRow key={test._id} test={test} panelTone={panelTone} canReview={canReview} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

const mockType = PropTypes.shape({
  _id: PropTypes.string.isRequired,
  title: PropTypes.string,
  examName: PropTypes.string,
  description: PropTypes.string,
  startAt: PropTypes.string,
  endAt: PropTypes.string,
  computedStatus: PropTypes.string.isRequired,
  durationMinutes: PropTypes.number,
  totalQuestions: PropTypes.number,
  correctMarks: PropTypes.number,
  negativeMarks: PropTypes.number,
  showLeaderboardAfterEnd: PropTypes.bool,
});
PublishedMockList.propTypes = { tests: PropTypes.arrayOf(mockType).isRequired, canReview: PropTypes.bool.isRequired };
MockRow.propTypes = { test: mockType.isRequired, panelTone: PropTypes.string.isRequired, canReview: PropTypes.bool.isRequired };
TestWindow.propTypes = { test: mockType.isRequired };
DateLine.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string };
