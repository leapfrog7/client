import { pageFrame } from "../../components/layout/pageFrame";
import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiBookOpen,
  FiCalendar,
  FiCheckSquare,
  FiChevronRight,
  FiCreditCard,
  FiFileText,
  FiGrid,
  FiHelpCircle,
  FiHome,
  FiMapPin,
  FiMessageSquare,
  FiSearch,
  FiSettings,
  FiUsers,
} from "react-icons/fi";
import Unauthorized from "../Unauthorized";
import { AdminErrorBoundary } from "./components/AdminUi";

const GROUPS = [
  {
    title: "Exam content",
    items: [
      {
        to: "mcqs",
        title: "MCQ Management",
        desc: "Review topics and manage practice questions.",
        Icon: FiHelpCircle,
      },
      {
        to: "ldce-cycles",
        title: "LDCE exam cycles",
        desc: "Record exam dates and preview subscription expiry changes.",
        Icon: FiCalendar,
      },
      {
        to: "prevYear",
        title: "Previous Years",
        desc: "Manage papers, questions and year visibility.",
        Icon: FiFileText,
      },
      {
        to: "mocks",
        title: "Mock Tests",
        desc: "Prepare tests, review questions and follow attempts.",
        Icon: FiCheckSquare,
      },
      {
        to: "aobr",
        title: "AoBR Management",
        desc: "Maintain ministries and allocations of work.",
        Icon: FiBookOpen,
      },
    ],
  },
  {
    title: "Publishing",
    items: [
      {
        to: "pib",
        title: "PIB Import",
        desc: "Collect headlines and prepare current-affairs drafts.",
        Icon: FiBookOpen,
      },
      {
        to: "resourceMgmt",
        title: "Resource Management",
        desc: "Edit rules, acts, manuals and their sections.",
        Icon: FiFileText,
      },
    ],
  },
  {
    title: "People & feedback",
    items: [
      {
        to: "users",
        title: "User Management",
        desc: "Find users and manage account details.",
        Icon: FiUsers,
      },
      {
        to: "revenue",
        title: "Revenue Management",
        desc: "Review payments, renewals and adjustments.",
        Icon: FiCreditCard,
      },
      {
        to: "feedbackMgmt",
        title: "Question Feedback",
        desc: "Review feedback and reported question issues.",
        Icon: FiMessageSquare,
      },
      {
        to: "generalFeedback",
        title: "General Feedback",
        desc: "Read site feedback and suggestions.",
        Icon: FiMessageSquare,
      },
    ],
  },
  {
    title: "Utilities & planning",
    items: [
      {
        to: "cghs",
        title: "CGHS Unit Management",
        desc: "Maintain hospitals, labs and directory details.",
        Icon: FiMapPin,
      },
      {
        to: "cghs-rates",
        title: "CGHS Rates Management",
        desc: "Prepare rate revisions and review procedures.",
        Icon: FiCreditCard,
      },
      {
        to: "ideasMgmt",
        title: "Ideas & Roadmap",
        desc: "Organize ideas, tasks and progress.",
        Icon: FiSettings,
      },
    ],
  },
];
const MODULES = GROUPS.flatMap((group) => group.items);
const pathFor = (item) => "/adminDashboard/" + item.to;
function adminSession() {
  try {
    const value = jwtDecode(localStorage.getItem("jwtToken") || "");
    return String(value.userType || "").toLowerCase() === "admin" &&
      (!value.exp || Date.now() < value.exp * 1000)
      ? value
      : null;
  } catch {
    return null;
  }
}
export default function AdminDashboard() {
  const [session, setSession] = useState(adminSession);
  const [search, setSearch] = useState("");
  const location = useLocation(),
    navigate = useNavigate();
  useEffect(() => {
    const update = () => setSession(adminSession());
    window.addEventListener("storage", update);
    window.addEventListener("auth:session-changed", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("auth:session-changed", update);
    };
  }, []);
  const active = MODULES.find(
    (item) =>
      location.pathname === pathFor(item) ||
      location.pathname.startsWith(pathFor(item) + "/"),
  );
  const isRoot = /^\/adminDashboard\/?$/.test(location.pathname);
  const query = search.trim().toLowerCase();
  if (!session) return <Unauthorized />;
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-indigo-500">
      <a
        href="#admin-content"
        className="sr-only z-[120] rounded-lg bg-indigo-700 p-3 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to workspace
      </a>
      <div className={pageFrame + " py-3"}>
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <Link
            to="/adminDashboard"
            className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-white">
              <FiGrid aria-hidden="true" size={15} />
            </span>
            Admin Dashboard
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            <FiHome aria-hidden="true" />
            View site
            <FiArrowUpRight aria-hidden="true" />
          </Link>
        </header>
        <div className="grid min-w-0 gap-4 xl:grid-cols-[208px_minmax(0,1fr)]">
          <aside className="hidden self-start xl:sticky xl:top-4 xl:block">
            <nav aria-label="Admin modules" className="space-y-4">
              <NavLink
                end
                to="/adminDashboard"
                className={({ isActive }) =>
                  "flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-semibold " +
                  (isActive
                    ? "bg-indigo-100 text-indigo-800"
                    : "text-slate-600 hover:bg-white")
                }
              >
                <FiGrid aria-hidden="true" />
                Overview
              </NavLink>
              {GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {group.title}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map(({ Icon, ...item }) => (
                      <NavLink
                        key={item.to}
                        to={pathFor(item)}
                        aria-label={item.title}
                        className={({ isActive }) =>
                          "flex min-h-9 items-center gap-2 rounded-lg px-3 py-2 text-xs leading-4 transition-colors " +
                          (isActive
                            ? "bg-indigo-100 font-semibold text-indigo-800"
                            : "text-slate-600 hover:bg-white hover:text-slate-950")
                        }
                      >
                        <Icon
                          aria-hidden="true"
                          className="shrink-0"
                          size={14}
                        />
                        <span>{item.title}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
          <div className="min-w-0">
            <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 xl:hidden">
              <label className="min-w-0">
                <span className="sr-only">Admin module</span>
                <select
                  aria-label="Admin module"
                  value={active?.to || ""}
                  onChange={(event) =>
                    navigate(
                      event.target.value
                        ? "/adminDashboard/" + event.target.value
                        : "/adminDashboard",
                    )
                  }
                  className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium"
                >
                  <option value="">Overview · all modules</option>
                  {GROUPS.map((group) => (
                    <optgroup key={group.title} label={group.title}>
                      {group.items.map((item) => (
                        <option key={item.to} value={item.to}>
                          {item.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              {!isRoot && (
                <Link
                  to="/adminDashboard"
                  aria-label="All admin modules"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500"
                >
                  <FiGrid aria-hidden="true" />
                </Link>
              )}
            </div>
            {!isRoot && (
              <nav
                aria-label="Breadcrumb"
                className="mb-3 hidden flex-wrap items-center gap-1.5 px-1 text-[11px] text-slate-500 sm:flex"
              >
                <Link
                  to="/adminDashboard"
                  className="inline-flex min-h-8 items-center gap-1 text-indigo-700"
                >
                  <FiArrowLeft aria-hidden="true" />
                  All admin modules
                </Link>
                <FiChevronRight aria-hidden="true" />
                <span aria-current="page">
                  {active?.title || "Workspace"}
                  {active?.to === "resourceMgmt" &&
                  location.pathname.endsWith("/sections")
                    ? " / Sections"
                    : ""}
                </span>
                {active?.to === "cghs" && (
                  <Link
                    to="/pages/public/cghs-units"
                    className="ml-auto inline-flex min-h-8 items-center gap-1"
                  >
                    View public directory
                    <FiArrowUpRight aria-hidden="true" />
                  </Link>
                )}
              </nav>
            )}
            <main
              id="admin-content"
              tabIndex={-1}
              className="min-w-0 scroll-mt-4 [&_h1]:!font-sans [&_h2]:!font-sans [&_h3]:!font-sans"
            >
              {isRoot ? (
                <section aria-labelledby="admin-overview-heading">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                    <div>
                      <p className="mb-1 text-[11px] font-medium text-indigo-700">
                        Administration
                      </p>
                      <h1
                        id="admin-overview-heading"
                        className="text-lg font-semibold sm:text-xl"
                      >
                        Choose your workspace
                      </h1>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Questions, publishing, people and utilities in one
                        place.
                      </p>
                    </div>
                    <label className="relative w-full sm:w-64">
                      <span className="sr-only">Find an admin module</span>
                      <FiSearch
                        aria-hidden="true"
                        className="absolute left-3 top-3 text-slate-400"
                        size={14}
                      />
                      <input
                        type="search"
                        aria-label="Find an admin module"
                        placeholder="Find a module"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-base sm:text-[13px]"
                      />
                    </label>
                  </div>
                  <div aria-label="Admin workspaces" className="space-y-5">
                    {GROUPS.map((group) => {
                      const items = group.items.filter((item) =>
                        (item.title + " " + item.desc + " " + group.title)
                          .toLowerCase()
                          .includes(query),
                      );
                      return items.length ? (
                        <section key={group.title} aria-label={group.title}>
                          <h2 className="mb-2 px-1 text-xs font-semibold text-slate-500">
                            {group.title}
                          </h2>
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
                            {items.map(({ Icon, ...item }) => (
                              <Link
                                key={item.to}
                                to={pathFor(item)}
                                className="group flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-300 hover:bg-indigo-50/30"
                              >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                                  <Icon aria-hidden="true" size={17} />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <h3 className="text-[13px] font-semibold leading-5">
                                    {item.title}
                                  </h3>
                                  <p className="mt-1 text-xs leading-5 text-slate-500">
                                    {item.desc}
                                  </p>
                                </div>
                                <FiChevronRight
                                  aria-hidden="true"
                                  className="mt-1 shrink-0 text-slate-300 group-hover:text-indigo-600"
                                  size={14}
                                />
                              </Link>
                            ))}
                          </div>
                        </section>
                      ) : null;
                    })}
                  </div>
                  {query &&
                    !MODULES.some((item) =>
                      (
                        item.title +
                        " " +
                        item.desc +
                        " " +
                        GROUPS.find((group) => group.items.includes(item)).title
                      )
                        .toLowerCase()
                        .includes(query),
                    ) && (
                      <div
                        role="status"
                        className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center"
                      >
                        <p className="text-sm font-semibold">
                          No modules found
                        </p>
                        <button
                          type="button"
                          onClick={() => setSearch("")}
                          className="mt-2 min-h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-indigo-700"
                        >
                          Clear search
                        </button>
                      </div>
                    )}
                </section>
              ) : (
                <AdminErrorBoundary key={location.pathname}>
                  <Outlet />
                </AdminErrorBoundary>
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
