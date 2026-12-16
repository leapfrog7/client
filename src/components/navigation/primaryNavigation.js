import {
  BookOpen,
  BriefcaseBusiness,
  Calculator,
  ChartNoAxesColumn,
  CircleHelp,
  ClipboardList,
  CreditCard,
  FileText,
  Files,
  Hospital,
  Info,
  Library,
  ListFilter,
  ListTodo,
  Mail,
  MessageCircle,
  PenTool,
  PiggyBank,
  Receipt,
  Sheet,
  ShieldCheck,
  Table2,
  Timer,
} from "lucide-react";
import { navItems } from "../../data/menuItems";
import { activeNavigationTrail } from "./navigationModel";
const subjects = navItems.filter((item) =>
  ["paper-i", "paper-ii"].includes(item.id),
);
const pyqAndMockSections = [
  {
    id: "pyq",
    label: "Previous-year papers",
    items: [
      {
        id: "pyq-papers",
        label: "Full Previous Year Papers",
        icon: FileText,
        path: "/pages/quiz/previousYear/Exam",
      },
      {
        id: "pyq-topics",
        label: "Topic-wise PYQ Practice",
        icon: ListFilter,
        path: "/pages/quiz/pyq/topic",
      },
    ],
  },
  {
    id: "mocks",
    label: "Mocks",
    items: [
      {
        id: "mocks",
        label: "Mock Tests",
        path: "/mock-tests",
        icon: Timer,
      },
      {
        id: "mock-results",
        label: "Find my mock result",
        icon: ChartNoAxesColumn,
        path: "/mock-tests/results",
      },
    ],
  },
];

export const navigation = [
  {
    id: "study",
    label: "Study",
    icon: BookOpen,
    submenu: subjects,
  },
  {
    id: "pyqs-mocks",
    label: "PYQs & Mocks",
    icon: ClipboardList,
    sections: pyqAndMockSections,
    submenu: pyqAndMockSections.flatMap((section) => section.items),
  },
  {
    id: "resources",
    label: "Resources",
    icon: Library,
    path: "/pages/public/resources",
  },
  {
    id: "tools-for-you",
    label: "Tools for You",
    icon: Calculator,
    submenu: [
      {
        id: "pay-matrix",
        label: "7th CPC Pay Matrix",
        icon: Table2,
        path: "/pages/public/7thCPC-paymatrix",
      },
      {
        id: "cghs-rates",
        label: "CGHS Rates and Cost Estimate",
        icon: Receipt,
        path: "/pages/public/cghs-rates",
      },
      {
        id: "cghs-units",
        label: "CGHS Units",
        icon: Hospital,
        path: "/pages/public/cghs-units",
      },
      {
        id: "pension",
        label: "NPS/UPS Comparison",
        icon: PiggyBank,
        path: "/pages/public/nps-or-ups",
      },
    ],
  },
  {
    id: "workplace-tools",
    label: "Workplace Tools",
    icon: BriefcaseBusiness,
    submenu: [
      {
        id: "drafting",
        label: "Drafting Studio",
        icon: PenTool,
        path: "/pages/tools/drafting",
      },
      {
        id: "pdf",
        label: "PDF Tools",
        path: "/pages/public/pdf-utility",
        icon: Files,
      },
      {
        id: "excel",
        label: "Excel Tools",
        path: "/pages/tools/excel-utility",
        icon: Sheet,
      },
      {
        id: "tasks",
        label: "Task Manager",
        path: "/pages/tools/task-tracker",
        icon: ListTodo,
      },
    ],
  },
  {
    id: "about",
    label: "About",
    icon: Info,
    submenu: [
      {
        id: "about-page",
        label: "About UnderSigned",
        path: "/about",
        icon: Info,
      },
      {
        id: "faq",
        label: "FAQs",
        path: "/FAQs",
        icon: CircleHelp,
      },
      {
        id: "email",
        label: "Email support",
        icon: Mail,
        path: "mailto:leapfrog.testseries@gmail.com",
      },
      {
        id: "whatsapp",
        label: "WhatsApp support",
        icon: MessageCircle,
        path: "https://wa.me/918368371597",
      },
      {
        id: "subscription",
        label: "Subscription information",
        icon: CreditCard,
        path: "/subscribe",
      },
      {
        id: "privacy",
        label: "Privacy Policy",
        path: "/PrivacyPolicy",
        icon: ShieldCheck,
      },
    ],
  },
];
export const accountLinks = [
  { id: "dashboard", label: "My dashboard", path: "/" },
  { id: "settings", label: "Settings", path: "/settings" },
  { id: "subscription", label: "Subscription", path: "/subscribe" },
  { id: "help", label: "Help & FAQs", path: "/FAQs" },
  {
    id: "support",
    label: "Contact support",
    path: "mailto:leapfrog.testseries@gmail.com",
  },
];
export function trailFor(route) {
  return activeNavigationTrail(navigation, route);
}
export function labelFor(route) {
  if (route === "/") return "Home";
  return (
    [...trailFor(route)].reverse().find((x) => x.path)?.label ||
    accountLinks.find((x) => x.path === route)?.label ||
    {
      "/": "UnderSigned",
      "/login": "Sign in",
      "/register": "Register",
      "/adminDashboard": "Admin Dashboard",
    }[route] ||
    "Existing destination"
  );
}

export { navigation as primaryNavigation };
