import { navItems } from "./menuItems";

// Keep saved quiz URLs and the existing stats API stable when a subject changes paper.
const paperByPath = new Map();
for (const paper of navItems) {
  if (paper.id !== "paper-i" && paper.id !== "paper-ii") continue;
  for (const item of paper.submenu.flatMap(subject => subject.submenu ?? [subject])) {
    if (item.path?.startsWith("/pages/quiz/")) {
      paperByPath.set(item.path.toLowerCase(), paper.id === "paper-i" ? "paperI" : "paperII");
    }
  }
}

export function studyPaperForPath(path) {
  return paperByPath.get(path?.toLowerCase());
}

export function groupStudyStats(stats) {
  const grouped = { paperI: [], paperII: [] };
  for (const paper of Object.keys(grouped)) {
    for (const topic of stats[paper] ?? []) {
      grouped[studyPaperForPath(topic.path) ?? paper].push(topic);
    }
  }
  return grouped;
}
