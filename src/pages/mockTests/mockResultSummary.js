import { MOCK_TEST_SCHEDULE, formatMockDateForInput } from "../../util/mockSchedule";

const scheduledDay = value => formatMockDateForInput(value).slice(0, 10);
const legacyScheduleDates = new Set(MOCK_TEST_SCHEDULE.map(test => scheduledDay(test.startAt)));

export function getMockCycle(test) {
  const cycle = Number(test.ldceCycle);
  if (Number.isInteger(cycle) && cycle >= 2000) return cycle;
  const explicitYear = [test.examName, test.title].find(value => /\bLDCE\s+(20\d{2})\b/i.test(value ?? ""));
  if (explicitYear) return Number(explicitYear.match(/\bLDCE\s+(20\d{2})\b/i)[1]);
  return legacyScheduleDates.has(scheduledDay(test.startAt)) ? 2026 : null;
}

const submittedStatuses = new Set(["submitted", "auto_submitted"]);

function isSubmitted(result) {
  return result.isFinal && submittedStatuses.has(result.status) && !result.isDisqualified;
}

export function getMockMaximumMarks(mockTest) {
  const { totalQuestions, correctMarks } = mockTest ?? {};
  const maximum = totalQuestions * correctMarks;
  return Number.isFinite(maximum) && maximum > 0 ? maximum : null;
}

export function getResultMarks(result) {
  if (!isSubmitted(result) || !result.scoreAvailable || !Number.isFinite(result.score)) return null;
  return { earned: result.score, maximum: getMockMaximumMarks(result.mockTest) };
}

export function groupMockResults(results) {
  const groups = new Map();
  for (const result of results) {
    const cycle = result.mockTest ? getMockCycle(result.mockTest) : null;
    const id = cycle === null ? "earlier" : String(cycle);
    if (!groups.has(id)) {
      groups.set(id, { id, cycle, label: cycle === null ? "Earlier mocks" : "LDCE " + cycle, results: [] });
    }
    groups.get(id).results.push(result);
  }
  return Array.from(groups.values()).sort((a, b) => (b.cycle ?? 0) - (a.cycle ?? 0));
}

export function summarizeMockResults(results) {
  let submitted = 0;
  const percentages = [];
  for (const result of results) {
    if (isSubmitted(result)) submitted += 1;
    const marks = getResultMarks(result);
    if (marks?.maximum) percentages.push(marks.earned / marks.maximum);
  }
  return {
    submitted,
    average: percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : null,
    best: percentages.length ? Math.max(...percentages) : null,
  };
}
