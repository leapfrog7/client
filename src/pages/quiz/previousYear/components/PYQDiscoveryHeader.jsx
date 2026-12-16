import PropTypes from "prop-types";
import { FileText, ListFilter } from "lucide-react";
import { NavLink } from "react-router-dom";
import { JumpLink } from "../../../../components/homepage/HomeControls";
import { action, focus } from "../../../../components/navigation/ui";

export default function PYQDiscoveryHeader({ title, children }) {
  return (
    <header className="border-b border-us27-line pb-4 sm:pb-5">
      <h1 className="text-2xl font-semibold tracking-tight text-us27-brand sm:text-3xl">{title}</h1>
      <p className="mt-1.5 text-sm leading-snug text-us27-muted sm:text-base">{children}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Ways to practice previous-year questions" className="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:flex-none">
          <NavLink to="/pages/quiz/previousYear/Exam" className={modeLink} end>
            <FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> Full papers
          </NavLink>
          <NavLink to="/pages/quiz/pyq/topic" className={modeLink} end>
            <ListFilter aria-hidden="true" className="h-4 w-4 shrink-0" /> By topic
          </NavLink>
        </nav>
        <JumpLink target="pyq-attempt-history" className={action + " shrink-0 !px-1.5 " + focus + " text-us27-brand hover:bg-slate-100 sm:!px-3 sm:text-sm"}>My attempts</JumpLink>
      </div>
    </header>
  );
}

const modeLink = ({ isActive }) =>
  action + " " + focus + (isActive ? " bg-white text-us27-brand ring-1 ring-us27-line" : " text-us27-muted hover:bg-white/70 hover:text-us27-brand");

PYQDiscoveryHeader.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};
