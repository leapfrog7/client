import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import SiteHeader from "./SiteHeader";
import { MobileNavigation } from "./ShellNavigation";
import Footer from "../Footer";
import { darkFocus } from "./ui";
/** Layout only. Account/session decisions and routed modules remain with callers. */
export default function SiteShell({
  isLoggedIn,
  username,
  accessStatus,
  verifyToken,
  children,
}) {
  const location = useLocation(),
    [mobileOpen, setMobileOpen] = useState(false),
    [accountEpoch, setAccountEpoch] = useState(0),
    [navEpoch, setNavEpoch] = useState(0),
    triggerRef = useRef(null),
    close = useCallback(() => setMobileOpen(false), []);
  useEffect(close, [location.key, close]);
  return (
    <div className="flex min-h-screen min-w-0 flex-col">
      <a
        href="#site-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("site-content")?.focus();
        }}
        className={
          "sr-only z-50 rounded-md bg-us27-accent px-4 py-3 text-us27-brand focus:not-sr-only focus:absolute focus:left-3 focus:top-3 " +
          darkFocus
        }
      >
        Skip to content
      </a>
      <SiteHeader
        {...{
          isLoggedIn,
          username,
          accessStatus,
          verifyToken,
          triggerRef,
          accountEpoch,
          navEpoch,
        }}
        isSidebarOpen={mobileOpen}
        onToggleSidebar={() => {
          setAccountEpoch((v) => v + 1);
          setMobileOpen((v) => !v);
        }}
        onAccountOpen={() => setNavEpoch((v) => v + 1)}
        onDesktopOpen={() => setAccountEpoch((v) => v + 1)}
      />
      <div
        id="site-content"
        tabIndex={-1}
        className="min-w-0 flex-1 focus:outline-none"
      >
        {children}
      </div>
      <Footer />
      <MobileNavigation
        {...{ isLoggedIn, username, accessStatus, verifyToken, triggerRef }}
        open={mobileOpen}
        onClose={close}
        route={location.pathname}
        routeKey={location.key}
      />
    </div>
  );
}
SiteShell.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  username: PropTypes.string,
  accessStatus: PropTypes.string,
  verifyToken: PropTypes.func,
  children: PropTypes.node.isRequired,
};
