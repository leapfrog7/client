import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { Menu, UserRound, ChevronDown } from "lucide-react";
export const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-us27-brand";
export const action = "inline-flex min-h-11 min-w-0 max-w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-center text-sm font-semibold [overflow-wrap:anywhere] sm:text-base";
export const darkFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-us27-accent";
export const link =
  "flex min-h-11 w-full min-w-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm leading-5 text-slate-700 hover:bg-slate-100 " +
  focus;
export function Chevron({ open = false }) {
  return (
    <ChevronDown
      aria-hidden="true"
      focusable="false"
      size={16}
      strokeWidth={1.8}
      className={"shrink-0 " + (open ? "rotate-180" : "")}
    />
  );
}
export function MenuIcon() {
  return (
    <Menu
      aria-hidden="true"
      focusable="false"
      size={20}
      strokeWidth={1.8}
      className="shrink-0"
    />
  );
}
export function UserIcon() {
  return (
    <UserRound
      aria-hidden="true"
      focusable="false"
      size={20}
      strokeWidth={1.8}
      className="shrink-0"
    />
  );
}
export function DestinationLink({ item, onNavigate, children, ...props }) {
  const activated = (event) => {
    if (
      !event.defaultPrevented &&
      event.button === 0 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    )
      onNavigate?.(item.path);
  };
  return /^(https?:|mailto:)/.test(item.path) ? (
    <a {...props} href={item.path} onClick={activated}>
      {children || item.label}
    </a>
  ) : (
    <Link {...props} to={item.path} onClick={activated}>
      {children || item.label}
    </Link>
  );
}
Chevron.propTypes = { open: PropTypes.bool };
DestinationLink.propTypes = {
  item: PropTypes.shape({
    path: PropTypes.string.isRequired,
    label: PropTypes.string,
  }),
  onNavigate: PropTypes.func,
  children: PropTypes.node,
};
