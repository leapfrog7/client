import PropTypes from "prop-types";
import { FiAlertCircle, FiCalendar, FiClock, FiList } from "react-icons/fi";
import { focus } from "../../components/navigation/ui";
import { formatMockDateTime } from "../../util/mockSchedule";

const statuses = {
  active: { label: "Open now", tone: "bg-emerald-50 text-emerald-900" },
  upcoming: { label: "Upcoming", tone: "bg-amber-50 text-amber-900" },
  closed: { label: "Closed", tone: "bg-slate-100 text-slate-700" },
};
const marks = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 4 });

function WindowDate({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-2 text-sm font-medium text-us27-muted">
        <FiCalendar aria-hidden="true" className="h-4 w-4 shrink-0" /> {label}
      </dt>
      <dd className="mt-0.5 font-semibold tabular-nums text-us27-brand">
        <time dateTime={value}>{formatMockDateTime(value)}</time>
      </dd>
    </div>
  );
}

function WindowWarning({ milliseconds }) {
  const minutes = Math.floor(milliseconds / 60000);
  const remaining = minutes === 0 ? "less than a minute" : "about " + minutes + (minutes === 1 ? " minute" : " minutes");

  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 leading-relaxed text-amber-950">
      <FiAlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <p><strong>Late start.</strong> The window closes in {remaining}. Your attempt ends at the closing time.</p>
    </div>
  );
}

export default function MockStartDetails({ test, remainingMs }) {
  const status = statuses[test.computedStatus];
  const { title, examName, description, durationMinutes, totalQuestions, correctMarks, negativeMarks } = test;
  const late = test.computedStatus === "active" && remainingMs > 0 && remainingMs < durationMinutes * 60000;

  return (
    <section aria-label="Test details" className="min-w-0 space-y-3.5 rounded-xl border border-us27-line bg-white p-3.5 sm:p-5 [overflow-wrap:anywhere] lg:space-y-4 lg:rounded-none lg:border-0 lg:p-6 xl:p-7">
      <header className="space-y-1">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5 lg:items-center lg:justify-start">
          <h2 className="min-w-0 text-lg font-semibold leading-snug text-us27-brand sm:text-xl lg:text-2xl lg:tracking-tight">{title || "Mock test"}</h2>
          {status && <span className={"rounded-md px-2 py-1 text-sm font-semibold leading-snug " + status.tone}>{status.label}</span>}
        </div>
        {examName && <p className="text-sm text-us27-muted">{examName}</p>}
        {description && <p className="text-us27-muted">{description}</p>}
      </header>

      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7.5rem),1fr))] gap-x-3 gap-y-2.5 rounded-lg bg-us27-brand/5 px-3 py-2.5 sm:p-3.5 lg:gap-x-6 lg:rounded-none lg:border-y lg:border-us27-line lg:bg-transparent lg:px-0 lg:py-3.5">
        <WindowDate label="Opens" value={test.startAt} />
        <WindowDate label="Closes" value={test.endAt} />
      </dl>
      <div className="space-y-1 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-4 lg:gap-y-1 lg:space-y-0">
        <p className="flex flex-wrap gap-x-4 gap-y-1 font-medium text-us27-brand">
          <span className="inline-flex items-center gap-1.5">
            <FiList aria-hidden="true" className="h-4 w-4 shrink-0" /> {totalQuestions} questions
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FiClock aria-hidden="true" className="h-4 w-4 shrink-0" /> {durationMinutes} minutes
          </span>
        </p>
        <p className="text-sm text-us27-muted">
          +{marks.format(correctMarks)} correct · {negativeMarks ? "−" : ""}{marks.format(negativeMarks)} incorrect
        </p>
      </div>

      {late && <WindowWarning milliseconds={remainingMs} />}
      {test.computedStatus !== "closed" && (
        <p className="flex items-start gap-2 rounded-md bg-slate-50 px-3 py-2.5 text-sm leading-relaxed text-us27-muted">
          <FiClock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-us27-brand" />
          <span><strong className="text-us27-brand">The timer keeps running</strong> if you leave or lose connection. You can return to the same attempt.</span>
        </p>
      )}
      {test.instructions && (
        <details className="border-t border-us27-line pt-1">
          <summary className={"min-h-11 cursor-pointer rounded-md py-2.5 font-semibold text-us27-brand " + focus}>Test instructions</summary>
          <p className="whitespace-pre-wrap pt-1 leading-relaxed text-us27-muted">{test.instructions}</p>
        </details>
      )}
    </section>
  );
}

WindowDate.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string };
WindowWarning.propTypes = { milliseconds: PropTypes.number.isRequired };
MockStartDetails.propTypes = {
  test: PropTypes.shape({
    title: PropTypes.string,
    examName: PropTypes.string,
    description: PropTypes.string,
    computedStatus: PropTypes.string,
    startAt: PropTypes.string,
    endAt: PropTypes.string,
    durationMinutes: PropTypes.number.isRequired,
    totalQuestions: PropTypes.number.isRequired,
    correctMarks: PropTypes.number.isRequired,
    negativeMarks: PropTypes.number.isRequired,
    instructions: PropTypes.string,
  }).isRequired,
  remainingMs: PropTypes.number,
};
