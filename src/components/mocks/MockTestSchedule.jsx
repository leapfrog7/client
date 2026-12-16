import { useEffect, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { action, focus } from "../navigation/ui";
import { MOCK_TEST_SCHEDULE, formatMockDateTime } from "../../util/mockSchedule";
import { appleCalendarUrl, calendarPlatform, googleCalendarUrl, mockCalendarPath, MOCK_CALENDAR_PATH } from "../../util/mockCalendar";

const linkClass = action + " " + focus + " border border-us27-line bg-white text-us27-brand no-underline hover:bg-slate-50";
const scheduleEndsAt = Date.parse(MOCK_TEST_SCHEDULE.at(-1).endAt);
const maxTimerDelay = 2147483647;

export default function MockTestSchedule() {
  const [platform] = useState(calendarPlatform);
  const [app, setApp] = useState(platform);
  const [archived, setArchived] = useState(() => Date.now() >= scheduleEndsAt);
  const canAddCalendar = !archived && (platform === "google" || platform === "apple");

  useEffect(() => {
    if (archived) return;
    let timer;

    function checkClosingTime() {
      clearTimeout(timer);
      const remaining = scheduleEndsAt - Date.now();
      if (remaining <= 0) setArchived(true);
      else timer = setTimeout(checkClosingTime, Math.min(remaining, maxTimerDelay));
    }

    checkClosingTime();
    window.addEventListener("pageshow", checkClosingTime);
    document.addEventListener("visibilitychange", checkClosingTime);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", checkClosingTime);
      document.removeEventListener("visibilitychange", checkClosingTime);
    };
  }, [archived]);

  const datesTable = (
    <table className="block w-full text-left text-sm sm:table">
      <caption className="sr-only">October to December 2026 mock tests. All dates and times are in Indian Standard Time.</caption>
      <thead className="sr-only sm:not-sr-only sm:table-header-group">
        <tr className="border-b bg-slate-50 text-slate-600"><th scope="col" className="px-4 py-3">Test</th><th scope="col" className="px-4 py-3">Opens (IST)</th><th scope="col" className="px-4 py-3">Closes (IST)</th>{canAddCalendar && <th scope="col" className="px-4 py-3">Calendar</th>}</tr>
      </thead>
      <tbody className="block divide-y divide-slate-100 sm:table-row-group">
        {MOCK_TEST_SCHEDULE.map(slot => <tr key={slot.startAt} className="grid gap-1 py-3 sm:table-row sm:py-0">
          <th scope="row" className="block px-4 py-1 font-semibold text-slate-900 sm:table-cell sm:py-3">{slot.title}</th>
          <td className="block px-4 py-1 text-slate-700 sm:table-cell sm:py-3"><span className="font-medium sm:hidden">Opens: </span><time dateTime={slot.startAt}>{formatMockDateTime(slot.startAt)}</time></td>
          <td className="block px-4 py-1 text-slate-700 sm:table-cell sm:py-3"><span className="font-medium sm:hidden">Closes: </span><time dateTime={slot.endAt}>{formatMockDateTime(slot.endAt)}</time></td>
          {canAddCalendar && <td className="block px-4 py-1 sm:table-cell sm:py-3">{app === "google" ?
            <a href={googleCalendarUrl(slot)} target="_blank" rel="noopener noreferrer" aria-label={"Add " + slot.title + " to Google Calendar"} className={linkClass}>Add</a> :
            <a href={mockCalendarPath(slot)} download={app === "file" ? true : undefined} aria-label={"Open " + slot.title + " calendar file"} className={linkClass}>Open .ics</a>}</td>}
        </tr>)}
      </tbody>
    </table>
  );

  if (archived) {
    return (
      <details className="group min-w-0 rounded-lg border border-us27-line bg-white">
        <summary className={"flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3 py-2.5 font-semibold text-us27-brand hover:bg-slate-50 sm:px-5 [&::-webkit-details-marker]:hidden " + focus}>
          <span>2026 mock test schedule archive</span>
          <FiChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 group-open:rotate-180" />
        </summary>
        {datesTable}
      </details>
    );
  }

  return (
    <section aria-labelledby="mock-schedule-title" className="min-w-0 rounded-lg border border-us27-line bg-white">
      <div className="rounded-t-lg bg-slate-50 px-3 py-3 sm:px-5">
        <h2 id="mock-schedule-title" className="font-semibold text-us27-brand">2026 mock test schedule</h2>
        <p className="mt-1 leading-relaxed text-us27-muted">Planned windows for the October–December 2026 series. Each runs from 9:00 am IST to 9:00 pm IST the next day. Check the published list above for availability.</p>
      </div>
      {canAddCalendar && <div className="space-y-3 border-b border-us27-line p-3 sm:px-5">
        <h3 className="font-semibold text-slate-900">Add to calendar</h3>
        <label className="flex max-w-full flex-wrap items-center gap-2 text-sm text-slate-700">Calendar app
          <select aria-label="Calendar app" value={app} onChange={event => setApp(event.target.value)} className="min-h-11 min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-3 text-base">
            <option value="google">Google Calendar</option><option value="apple">Apple Calendar</option><option value="file">Other / calendar file</option>
          </select>
        </label>
        {app === "google" ? <p className="text-sm leading-6 text-slate-600">On Android or with Google Calendar, use Add below for each test. Check the details and tap Save in your calendar.</p> : app === "apple" ? <>
          <a href={appleCalendarUrl()} className={linkClass}>Subscribe in Apple Calendar</a>
          <p className="text-sm leading-6 text-slate-600">On iPhone or iPad, confirm Subscribe to add the full series as a read-only calendar. If it does not open, use Calendar → Calendars → Add Calendar → Add Subscription Calendar with the address below.</p>
          <input aria-label="Calendar subscription address" readOnly value={"https://undersigned.in" + MOCK_CALENDAR_PATH} onFocus={event => event.target.select()} className="block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2 text-sm" />
        </> : <p className="text-sm leading-6 text-slate-600">Download the series or a single test as an .ics file and import it into your calendar. Google Calendar file import requires a computer; on Android, choose Google Calendar above.</p>}
        <a href={MOCK_CALENDAR_PATH} download="undersigned-ldce-mocks-2026.ics" className={linkClass}>Download full schedule (.ics)</a>
        <p className="text-xs leading-5 text-slate-500">Set reminders in your calendar app. Saved copies do not update automatically; Apple subscriptions refresh according to your calendar settings. The schedule does not confirm that a test is published. Check this page before starting.</p>
      </div>}
      {datesTable}
    </section>
  );
}
