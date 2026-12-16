import { inputError } from "./pdfRuntime.js";
export const SUBMISSION_STEPS = [
  { id: "files", label: "Choose files" },
  { id: "arrange", label: "Arrange pages" },
  { id: "options", label: "Set options" },
  { id: "prepare", label: "Prepare files" },
  { id: "review", label: "Review & download" },
];
export const freshSubmission = () => ({
  ids: [],
  step: "files",
  draft: null,
  preparedCount: 0,
  pages: null,
  selected: [],
  history: [],
  blankPaper: "match",
  numbering: false,
  start: "1",
  label: "Page",
  format: "total",
  skipCover: false,
  position: "bottom-right",
  font: "11",
  margin: "36",
  optimize: true,
  useLimit: false,
  size: "20",
  unit: "MB",
  rev: 0,
});
export function resetSubmissionSource() {
  return {
    step: "files",
    draft: null,
    preparedCount: 0,
    pages: null,
    selected: [],
    history: [],
    page: 1,
    gridPage: 1,
  };
}
export function submissionOptions(config, sourceFileCount) {
  return {
    pages: config.pages,
    blankPaper: config.blankPaper,
    numbering: config.numbering === true,
    number: {
      start: config.start,
      label: config.label,
      format: config.format,
      skipCover: config.skipCover,
      position: config.position,
      font: config.font,
      margin: config.margin,
    },
    optimize: config.optimize === true,
    useLimit: config.useLimit === true,
    size: config.size,
    unit: config.unit,
    sourceFileCount,
  };
}
export function identityPlan(pages, count) {
  return (
    !pages ||
    (pages.length === count &&
      pages.every(
        (item, index) => item.page === index && item.rotation % 360 === 0,
      ))
  );
}
export function assertSubmissionSources(docs) {
  if (!docs.length) throw inputError("Choose at least one PDF first.");
  if (docs.some((d) => d.kind !== "pdf"))
    throw inputError("Convert images to PDF before preparing a submission.");
}
