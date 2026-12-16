import { navItems } from "../../data/menuItems";
import { studyLinks } from "./homeLinks";

const [fullPapers, topicPractice] = studyLinks;
export const subjects = [
  ...navItems.filter(item => ["paper-i", "paper-ii"].includes(item.id)),
  {
    id: "pyqs",
    label: "Previous Year Questions",
    submenu: [
      { ...fullPapers, id: "full-papers", label: "Full papers" },
      { ...topicPractice, id: "topic-practice" },
    ],
  },
];
