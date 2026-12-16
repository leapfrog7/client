import PropTypes from "prop-types";
import { FiCalendar } from "react-icons/fi";

export default function Validity({ value }) {
  if (!value) return null;
  const { cycles, activatedAt, needsReview, examDates, datesUnavailable } = value;
  if (!cycles?.length && !activatedAt && !needsReview) return null;
  return <div className="min-w-0 space-y-1 text-sm leading-5">
    {cycles?.length > 0 && <p className="font-semibold text-us27-brand">{cycles.map(y => "LDCE " + y).join(" + ")}</p>}
    {activatedAt && <p className="text-slate-600">Activated {new Date(activatedAt).toLocaleDateString("en-IN", {
      day:"numeric", month:"short", year:"numeric", timeZone:"Asia/Kolkata",
    })}</p>}
    {needsReview && <p className="text-amber-900">Activation date needs review. Access continues.</p>}
    {datesUnavailable && <p>Exam dates temporarily unavailable.</p>}
    {examDates && cycles.map(year => <p key={year} className="flex items-start gap-2 pt-1 text-slate-700">
      <FiCalendar aria-hidden className="mt-0.5 shrink-0" />
      <span>LDCE {year} final paper · {examDates[year] ? new Date(examDates[year]+"T00:00:00+05:30").toLocaleDateString("en-IN", {
        dateStyle:"long", timeZone:"Asia/Kolkata",
      }) : "Date awaited"}</span>
    </p>)}
  </div>;
}
Validity.propTypes = {value:PropTypes.object};
