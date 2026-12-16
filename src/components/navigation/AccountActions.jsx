import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  House as FiHome,
  CircleHelp as FiHelpCircle,
  Mail as FiMail,
  CreditCard as FiCreditCard,
  Settings as FiSettings,
} from "lucide-react";
import SignOutButton from "../SignOutButton";
import { accessStatusMeta } from "./accessStatusMeta";

export default function AccountActions({
  username,
  accessStatus,
  verifyToken,
  onNavigate,
}) {
  const status = accessStatusMeta(accessStatus);
  const links = [
    { to: "/", label: "My dashboard", icon: FiHome },
    { to: "/settings", label: "Settings", icon: FiSettings },
    { to: "/subscribe", label: "Subscription", icon: FiCreditCard },
    { to: "/FAQs", label: "Help & FAQs", icon: FiHelpCircle },
  ];
  return (
    <div className="text-slate-700">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
        <p className="min-w-0 flex-1 basis-20 truncate text-sm font-semibold text-slate-900">
          {username || "My account"}
        </p>
        <p className="inline-flex max-w-full items-center gap-1.5 text-xs font-medium text-slate-600">
          <span
            aria-hidden="true"
            className={"size-1.5 shrink-0 rounded-full " + status.dot}
          />
          {status.label}
        </p>
      </div>
      <div className="border-b border-slate-100 px-3 pb-2" onClick={onNavigate}>
        <SignOutButton verifyToken={verifyToken} showLabel />
      </div>
      <div className="pt-1">
        {links.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand"
          >
            <Icon
              size={20}
              strokeWidth={1.8}
              aria-hidden="true"
              className="shrink-0"
            />
            {label}
          </Link>
        ))}
        <a
          href="mailto:leapfrog.testseries@gmail.com"
          onClick={onNavigate}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand"
        >
          <FiMail size={20} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
          Contact support
        </a>
      </div>
    </div>
  );
}
AccountActions.propTypes = {
  username: PropTypes.string,
  accessStatus: PropTypes.string,
  verifyToken: PropTypes.func,
  onNavigate: PropTypes.func.isRequired,
};
