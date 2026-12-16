export const pyqScoresHash = "#pyq-scores";
export const pyqScoresPath = "/" + pyqScoresHash;
export const pyqScoresSignIn = "/login?returnUrl=" + encodeURIComponent(pyqScoresPath);

export const studyLinks = [
  {
    label: "Previous-year papers",
    path: "/pages/quiz/previousYear/Exam",
    description: "Practise a complete paper and reopen your results.",
  },
  {
    label: "Topic-wise PYQs",
    path: "/pages/quiz/pyq/topic",
    description: "Choose a topic and years for focused practice.",
  },
  {
    label: "Current Affairs",
    path: "/pages/current_affairs",
    description: "Read, save and continue your monthly revision.",
  },
  {
    label: "Mock Tests",
    path: "/mock-tests",
    description: "Timed mock participation is open to everyone.",
  },
  {label: "View mock results", path: "/mock-tests/results", description: "Find and review your own mock attempt."},
];
export const personalTools = [
  {
    label: "CGHS Rates",
    path: "/pages/public/cghs-rates",
    description: "Look up rates and prepare an estimate.",
  },
  {
    label: "CGHS Units",
    path: "/pages/public/cghs-units",
    description: "Find hospitals, laboratories and other units.",
  },
  {
    label: "7th CPC Pay Matrix",
    path: "/pages/public/7thCPC-paymatrix",
    description: "Look up pay levels and cells.",
  },
  {
    label: "NPS/UPS Comparison",
    path: "/pages/public/nps-or-ups",
    description: "Explore pension and retirement scenarios.",
  },
];
export const workplaceTools = [
  {
    label: "PDF Tools",
    path: "/pages/public/pdf-utility",
    description: "Merge, compress, split, rotate and more.",
  },
  {
    label: "Excel Tools",
    path: "/pages/tools/excel-utility",
    description: "Clean, analyse and prepare workbook reports.",
  },
  {
    label: "Drafting Studio",
    path: "/pages/tools/drafting",
    description: "Build documents and reuse routine text.",
  },
  {
    label: "Task Manager",
    path: "/pages/tools/task-tracker",
    description:
      "Track tasks and follow-ups. Account required; no paid subscription.",
  },
];

export function iconForPath(path) {
  if (path.includes("cghs-units")) return "hospital";
  if (path.includes("cghs-rates")) return "calculator";
  if (path.includes("7thCPC")) return "table";
  if (path.includes("nps-or-ups")) return "calculator";
  if (path.includes("pdf-utility")) return "file";
  if (path.includes("excel-utility")) return "table";
  if (path.includes("drafting")) return "pen";
  if (path.includes("task-tracker")) return "paper";
  if (path.includes("current_affairs")) return "file";
  if (path.includes("mock-tests")) return "time";
  if (path.includes("previousYear") || path.includes("pyq")) return "paper";
  if (path.includes("resources")) return "library";
  return "book";
}
