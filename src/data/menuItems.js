import {
  Banknote,
  BookOpen,
  BookText,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  Coins,
  FileSearch,
  FolderOpen,
  HandHeart,
  Handshake,
  Landmark,
  ListChecks,
  Luggage,
  NotebookText,
  Newspaper,
  PiggyBank,
  ReceiptText,
  Route,
  Search,
  UsersRound,
  Wallet,
} from "lucide-react";
import { LuFileSearch, LuNotebookText } from "react-icons/lu";
import { FaPenNib } from "react-icons/fa6";
import { AiOutlineAppstoreAdd } from "react-icons/ai";
import { CiHospital1 } from "react-icons/ci";
import { VscTable } from "react-icons/vsc";
import { TbInvoice } from "react-icons/tb";
import { GoTasklist } from "react-icons/go";

export const navItems = [
  {
    id: "paper-i",
    label: "Paper I",
    path: null,
    icon: NotebookText,
    submenu: [
      {
        id: "paper-i-constitution",
        label: "Constitution",
        path: "/pages/quiz/paper-i/Constitution",
        icon: Landmark,
      },
      {
        id: "paper-i-rti-act",
        label: "RTI Act",
        path: "/pages/quiz/paper-i/rti-act",
        icon: FileSearch,
      },
      {
        id: "paper-i-parliamentary-procedure",
        label: "Parliamentary Procedure",
        path: "/pages/quiz/paper-i/parliamentary-procedure",
        icon: UsersRound,
      },
      {
        id: "paper-i-aobr",
        label: "AoBR",
        path: null,
        icon: FolderOpen,
        submenu: [
          {
            id: "paper-i-aobr-aobr-quiz",
            label: "AoBR Quiz",
            path: "/pages/quiz/paper-i/AoBR",
            icon: ListChecks,
          },
          {
            id: "paper-i-aobr-aobr-full",
            label: "AoBR Full",
            path: "/pages/aobr/complete",
            icon: BookOpen,
          },
          {
            id: "paper-i-aobr-aobr-lookup",
            label: "AoBR Lookup",
            path: "/pages/aobr/lookup",
            icon: Search,
          },
        ],
      },

      {
        id: "paper-i-economy",
        label: "Economy",
        path: "/pages/quiz/paper-i/CA_Economy",
        icon: ChartNoAxesCombined,
      },

      {
        id: "paper-i-govt-schemes",
        label: "Govt. Schemes",
        path: "/pages/quiz/paper-i/CA_Schemes",
        icon: HandHeart,
      },

      {
        id: "paper-i-current-affairs",
        label: "Current Affairs",
        path: "/pages/current_affairs",
        icon: Newspaper,
      },
    ],
  },
  {
    id: "paper-ii",
    label: "Paper II",
    path: null,
    icon: NotebookText,
    submenu: [
      {
        id: "paper-ii-leave-rules",
        label: "Leave Rules",
        path: "/pages/quiz/paper-ii/leave-rules",
        icon: CalendarDays,
      },
      {
        id: "paper-ii-ccs-cca-rules",
        label: "CCS CCA Rules",
        path: "/pages/quiz/paper-ii/ccs-cca-rules",
        icon: ClipboardCheck,
      },
      {
        id: "paper-ii-pension-rules",
        label: "Pension Rules",
        path: "/pages/quiz/paper-ii/pension-rules",
        icon: PiggyBank,
      },
      {
        id: "paper-ii-conduct-rules",
        label: "Conduct Rules",
        path: "/pages/quiz/paper-ii/conduct-rules",
        icon: Handshake,
      },
      {
        id: "paper-ii-gfr",
        label: "GFR",
        path: "/pages/quiz/paper-ii/gfr",
        icon: ReceiptText,
      },
      {
        id: "paper-ii-dfpr",
        label: "DFPR",
        path: "/pages/quiz/paper-i/dfpr-2024",
        icon: Banknote,
      },
      {
        id: "paper-ii-office-procedure",
        label: "Office Procedure",
        path: "/pages/quiz/paper-ii/csmop",
        icon: BriefcaseBusiness,
      },
      {
        id: "paper-ii-fr",
        label: "FR",
        path: "/pages/quiz/paper-ii/fr_sr",
        icon: BookText,
      },
      {
        id: "paper-ii-ta-rules",
        label: "TA Rules",
        path: "/pages/quiz/paper-ii/ta_rules",
        icon: Route,
      },
      {
        id: "paper-ii-nps-rules",
        label: "NPS Rules",
        path: "/pages/quiz/paper-ii/nps-rules",
        icon: Wallet,
      },
      {
        id: "paper-ii-allowances",
        label: "Allowances",
        path: "/pages/quiz/paper-ii/allowances",
        icon: Coins,
      },
      {
        id: "paper-ii-ltc-rules",
        label: "LTC Rules",
        path: "/pages/quiz/paper-ii/ltc",
        icon: Luggage,
      },
    ],
  },

  // {
  //   label: "Register",
  //   path: "/register",
  //   icon: FiUserPlus,
  // },
  {
    id: "utilities",
    label: "Utilities",
    path: null,
    icon: AiOutlineAppstoreAdd, // You can change the icon to something else if you'd like
    submenu: [
      // {
      //   label: "NPS or UPS",
      //   path: "/pages/public/nps-or-ups",
      //   icon: GiTakeMyMoney, // Matching your Economy icon style
      // },
      {
        id: "utilities-cghs-units",
        label: "CGHS Units",
        path: "/pages/public/cghs-units",
        icon: CiHospital1, // Matching your Economy icon style
      },
      {
        id: "utilities-cghs-rates",
        label: "CGHS Rates",
        path: "/pages/public/cghs-rates",
        icon: TbInvoice, // Matching your Economy icon style
      },
      {
        id: "utilities-pay-matrix",
        label: "Pay Matrix",
        path: "/pages/public/7thCPC-paymatrix",
        icon: VscTable, // Matching your Economy icon style
      },
      {
        id: "utilities-pdf-tools",
        label: "PDF Tools",
        path: "/pages/public/pdf-utility", // 👈 NEW ENTRY
        icon: LuFileSearch, // You can change this to any relevant icon
      },
      {
        id: "utilities-task-manager",
        label: "Task Manager",
        path: "/pages/tools/task-tracker", // 👈 NEW ENTRY
        icon: GoTasklist, // You can change this to any relevant icon
      },
      {
        id: "utilities-drafting-studio",
        label: "Drafting Studio",
        path: "/pages/tools/drafting",
        icon: FaPenNib,
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    path: "/pages/public/resources",
    icon: LuNotebookText,
  },
];
