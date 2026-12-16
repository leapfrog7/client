export const MOCK_CALENDAR_ORIGIN = "https://undersigned.in";
export const MOCK_CALENDAR_PATH = "/calendars/ldce-mocks-2026.ics";
// Bump this timestamp when the advertised schedule changes.
export const MOCK_CALENDAR_REVISION = "20261018T000000Z";
const DETAILS = "Available for 36 hours. Each attempt lasts 30 minutes once started, including time away. Check the website for publication and current availability. No test on 7-8 November. Set reminders in your calendar app.";
export function calendarPlatform(nav = globalThis.navigator) {
  const ua = nav?.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && nav?.maxTouchPoints > 1)) return "apple";
  if (/Android/i.test(ua) || nav?.userAgentData?.platform === "Android") return "google";
  return "file";
}
export const calendarStamp = value => new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
export const mockCalendarPath = slot => "/calendars/ldce-mock-" + slot.startAt.slice(0, 10) + ".ics";
export const appleCalendarUrl = () => "webcal://undersigned.in" + MOCK_CALENDAR_PATH;
export function googleCalendarUrl(slot) {
  const query = new URLSearchParams({ action: "TEMPLATE", text: "UnderSigned LDCE - " + slot.title,
    dates: calendarStamp(slot.startAt) + "/" + calendarStamp(slot.endAt),
    stz: "Asia/Kolkata", etz: "Asia/Kolkata", ctz: "Asia/Kolkata",
    details: DETAILS + "\n" + MOCK_CALENDAR_ORIGIN + "/mock-tests", location: MOCK_CALENDAR_ORIGIN + "/mock-tests" });
  return "https://calendar.google.com/calendar/r/eventedit?" + query;
}
function escapeText(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}
// iCalendar folds physical lines at 75 UTF-8 octets, including continuation spaces.
function foldLine(line) {
  const encoder = new TextEncoder(); let result = "", bytes = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) { result += "\r\n "; bytes = 1; }
    result += character; bytes += length;
  }
  return result;
}
export function buildMockCalendar(slots) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//UnderSigned//LDCE Mock Schedule//EN", "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:UnderSigned LDCE Mock Tests 2026", "X-WR-TIMEZONE:Asia/Kolkata"];
  for (const slot of slots) lines.push("BEGIN:VEVENT", "UID:ldce-mock-" + slot.startAt.slice(0, 10) + "@undersigned.in",
    "DTSTAMP:" + MOCK_CALENDAR_REVISION, "LAST-MODIFIED:" + MOCK_CALENDAR_REVISION,
    "DTSTART:" + calendarStamp(slot.startAt), "DTEND:" + calendarStamp(slot.endAt),
    "SUMMARY:" + escapeText("UnderSigned LDCE - " + slot.title), "DESCRIPTION:" + escapeText(DETAILS),
    "URL:" + MOCK_CALENDAR_ORIGIN + "/mock-tests", "TRANSP:TRANSPARENT", "END:VEVENT");
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
