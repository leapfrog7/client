import { guestAccountLinks } from "../../auth/accountFlow";
import { pageFrame } from "../layout/pageFrame";
import PropTypes from "prop-types";
import { useLocation } from "react-router-dom";
import Logo from "../Logo";
import AccountMenu from "./AccountMenu";
import { DesktopNavigation } from "./ShellNavigation";
import { DestinationLink, MenuIcon, action, darkFocus } from "./ui";
export default function SiteHeader({
  isLoggedIn,
  username,
  accessStatus,
  verifyToken,
  isSidebarOpen,
  onToggleSidebar,
  triggerRef,
  accountEpoch = 0,
  navEpoch = 0,
  onAccountOpen,
  onDesktopOpen,
}) {
  const location = useLocation();
  const links = guestAccountLinks(location);
  return (
    <header className="relative z-40 font-us27 bg-us27-brand text-white">
      <div className={pageFrame + " flex min-h-16 flex-wrap items-center justify-between gap-2 py-2"}>
        <Logo />
        <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-2">
          {isLoggedIn ? (
            <AccountMenu
              {...{ isLoggedIn, username, accessStatus, verifyToken }}
              routeKey={location.key}
              mobileOpen={isSidebarOpen}
              dismissKey={accountEpoch}
              onOpen={onAccountOpen}
            />
          ) : (
            <>
              <DestinationLink
                item={{ label: "Register", path: links.register }}
                className={
                  action +
                  " hidden bg-us27-accent text-us27-brand hover:bg-yellow-400 sm:inline-flex " +
                  darkFocus
                }
              />
              <DestinationLink
                item={{ label: "Sign in", path: links.login }}
                className={
                  action +
                  " border border-white/30 px-2 text-white hover:bg-white/10 " +
                  darkFocus
                }
              />
            </>
          )}
          <button
            ref={triggerRef}
            type="button"
            aria-label="Open menu"
            aria-controls="mobile-navigation"
            aria-expanded={isSidebarOpen}
            onClick={onToggleSidebar}
            className={
              action +
              " px-2 text-white hover:bg-white/10 lg:hidden " +
              darkFocus
            }
          >
            <MenuIcon />
            <span className="sr-only sm:not-sr-only">Menu</span>
          </button>
        </div>
      </div>
      <DesktopNavigation
        route={location.pathname}
        routeKey={location.key}
        dismissKey={navEpoch}
        onOpen={onDesktopOpen}
      />
    </header>
  );
}
SiteHeader.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  username: PropTypes.string,
  accessStatus: PropTypes.string,
  verifyToken: PropTypes.func,
  isSidebarOpen: PropTypes.bool.isRequired,
  onToggleSidebar: PropTypes.func.isRequired,
  triggerRef: PropTypes.shape({ current: PropTypes.any }).isRequired,
  accountEpoch: PropTypes.number,
  navEpoch: PropTypes.number,
  onAccountOpen: PropTypes.func.isRequired,
  onDesktopOpen: PropTypes.func.isRequired,
};
