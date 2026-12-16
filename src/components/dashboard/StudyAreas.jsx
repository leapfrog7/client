import PropTypes from "prop-types";
import { HomeLink } from "../homepage/HomeControls";

export function PlanPrompt({ children }) {
  return <div className="rounded-xl bg-slate-50 px-3 py-2.5 sm:px-5 sm:py-3">
    <p className="text-sm text-us27-muted sm:text-base">{children}</p>
    <HomeLink to="/subscribe" variant="secondary" className="mt-2 no-underline">View subscription</HomeLink>
  </div>;
}

PlanPrompt.propTypes = { children: PropTypes.node.isRequired };
