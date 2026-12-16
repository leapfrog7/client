import { useLocation } from "react-router-dom";
import { guestAccountLinks } from "../../auth/accountFlow";
import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import ExistingAccountActions from "./AccountActions";
import {
  DestinationLink,
  Chevron,
  UserIcon,
  link,
  action,
  darkFocus,
} from "./ui";
import { DESKTOP_NAV_QUERY } from "./navigationModel";
export function ShellAccountActions({
  isLoggedIn,
  username,
  accessStatus,
  verifyToken,
  onNavigate,
}) {
  const links = guestAccountLinks(useLocation());
  return isLoggedIn ? (
    <ExistingAccountActions
      {...{ username, accessStatus, verifyToken, onNavigate }}
    />
  ) : (
    <div>
      <p className="px-3 pb-2 text-sm font-semibold text-us27-brand">
        Your account
      </p>
      {[
        { label: "Sign in", path: links.login },
        { label: "Register", path: links.register },
        { label: "Subscription information", path: "/subscribe" },
        { label: "Help & FAQs", path: "/FAQs" },
      ].map((item) => (
        <DestinationLink
          key={item.path}
          item={item}
          onNavigate={onNavigate}
          className={link}
        />
      ))}
    </div>
  );
}
export function AccountMenu({
  username,
  accessStatus,
  verifyToken,
  isLoggedIn,
  routeKey,
  mobileOpen,
  onOpen,
  dismissKey,
}) {
  const [open, setOpen] = useState(false),
    root = useRef(null),
    trigger = useRef(null),
    close = useCallback(() => setOpen(false), []);
  useEffect(close, [routeKey, mobileOpen, dismissKey, close]);
  useEffect(() => {
    if (!open) return;
    const outside = (e) => {
        if (!root.current?.contains(e.target)) close();
      },
      media = matchMedia(DESKTOP_NAV_QUERY);
    document.addEventListener("pointerdown", outside);
    media.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      media.removeEventListener("change", close);
    };
  }, [open, close]);
  return (
    <div
      ref={root}
      className="static min-w-0 lg:relative"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
          trigger.current?.focus({ preventScroll: true });
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label="Account"
        aria-controls="account-navigation"
        aria-expanded={open}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          onOpen();
          setOpen(!open);
        }}
        className={
          action +
          " max-w-full border border-white/30 text-white hover:bg-white/10 " +
          darkFocus
        }
      >
        <UserIcon />
        <span className="hidden max-w-44 truncate sm:inline">
          {username || "Account"}
        </span>
        <span aria-hidden="true" className="sm:hidden">Account</span>
        <span className="hidden sm:inline-flex"><Chevron open={open} /></span>
      </button>
      <nav
        hidden={!open}
        id="account-navigation"
        aria-label="Account navigation"
        className="absolute inset-x-3 top-full z-40 ml-auto mt-2 max-h-[min(28rem,calc(100dvh-8rem))] max-w-80 sm:inset-x-6 lg:left-auto lg:right-0 lg:w-80 overflow-y-auto overscroll-contain rounded-lg border border-slate-200 bg-white p-2 text-slate-900 shadow-md"
      >
        <ShellAccountActions
          {...{ isLoggedIn, username, accessStatus, verifyToken }}
          onNavigate={close}
        />
      </nav>
    </div>
  );
}

ShellAccountActions.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  username: PropTypes.string,
  accessStatus: PropTypes.string,
  verifyToken: PropTypes.func,
  onNavigate: PropTypes.func.isRequired,
};
AccountMenu.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  username: PropTypes.string,
  accessStatus: PropTypes.string,
  verifyToken: PropTypes.func,
  routeKey: PropTypes.string,
  mobileOpen: PropTypes.bool,
  onOpen: PropTypes.func.isRequired,
  dismissKey: PropTypes.number,
};
export default AccountMenu;
