import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link, useLocation } from "react-router-dom";
import { IoMdCloseCircle } from "react-icons/io";
import { BiLogoGmail } from "react-icons/bi";
import { FaWhatsapp } from "react-icons/fa";

import Logo from "./Logo";
import { primaryNavigation as navItems } from "./navigation/primaryNavigation";
import AccountActions from "./navigation/AccountActions";
import MobileNavigationTree from "./navigation/MobileNavigationTree";
import useMobileNavigationDialog from "./navigation/useMobileNavigationDialog";
import { activeNavigationTrail } from "./navigation/navigationModel";
export default function SideBar({
  isSidebarOpen,
  onClose,
  isLoggedIn,
  verifyToken,
  triggerRef,
  username,
  accessStatus,
}) {
  const location = useLocation(),
    dialogRef = useRef(null),
    initialFocusRef = useRef(null);
  const trail = useMemo(
    () => activeNavigationTrail(navItems, location.pathname),
    [location.pathname],
  );
  const activeIds = useMemo(
    () => new Set(trail.map((item) => item.id)),
    [trail],
  );
  const [expanded, setExpanded] = useState(new Set());
  useMobileNavigationDialog({
    open: isSidebarOpen,
    onClose,
    dialogRef,
    initialFocusRef,
    triggerRef,
    routeKey: location.key,
  });
  useEffect(() => {
    if (isSidebarOpen)
      setExpanded(
        new Set(trail.filter((item) => item.submenu).map((item) => item.id)),
      );
  }, [isSidebarOpen, trail]);
  const toggle = (id) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <dialog
      ref={dialogRef}
      id="mobile-navigation"
      aria-label="Mobile navigation"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 h-screen max-h-none w-full max-w-none border-0 bg-transparent p-0 text-white backdrop:bg-gray-700/80 supports-[height:100dvh]:h-[100dvh] md:hidden"
    >
      <div className="relative h-full w-4/5 max-w-sm overflow-y-auto bg-slate-900 p-3">
        <div className="mb-3 mt-1 flex items-center justify-between">
          <div onClick={onClose}>
            <Logo />
          </div>
          <button
            ref={initialFocusRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <IoMdCloseCircle aria-hidden="true" className="text-3xl" />
          </button>
        </div>
        <div className="mt-2 flex flex-col gap-4">
          <nav aria-label="Mobile menu">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Explore
            </p>
            <MobileNavigationTree
              items={navItems}
              expanded={expanded}
              onToggle={toggle}
              onNavigate={onClose}
              activeIds={activeIds}
              pathname={location.pathname}
            />
          </nav>
          {isLoggedIn ? (
            <section
              aria-label="Your account"
              className="rounded-xl bg-white p-2"
            >
              <AccountActions
                username={username}
                accessStatus={accessStatus}
                verifyToken={verifyToken}
                onNavigate={onClose}
              />
            </section>
          ) : (
            <section className="rounded-xl bg-white p-4 text-slate-800">
              <h2 className="text-sm font-semibold">
                Try it free for 24 hours
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Practice quizzes and PYQs. No payment needed.
              </p>
              <Link
                to="/register"
                onClick={onClose}
                className="mt-3 flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Register
              </Link>
              <Link
                to="/login"
                onClick={onClose}
                className="mt-1 flex min-h-11 items-center justify-center rounded-lg text-sm font-medium text-indigo-700 hover:bg-indigo-50"
              >
                Sign in
              </Link>
            </section>
          )}

          {/* Contact card */}
          <div className="border-t border-slate-700 px-1 py-3 text-center">
            <h2 className="text-slate-300 text-xs font-semibold mb-3">
              Contact Us
            </h2>
            <div className="text-gray-100 flex flex-col gap-3 text-center">
              <a
                href="mailto:leapfrog.testseries@gmail.com"
                className="hover:text-yellow-500 flex items-center justify-center text-sm bg-slate-200 text-gray-700 rounded-xl py-2"
              >
                <BiLogoGmail
                  aria-hidden="true"
                  className="mr-1 shrink-0 text-xl text-red-700"
                />
                <span className="min-w-0 break-all">
                  leapfrog.testseries@gmail.com
                </span>
              </a>
              <a
                href="https://wa.me/918368371597"
                className="hover:text-yellow-500 flex items-center justify-center text-sm bg-slate-200 text-gray-700 rounded-xl py-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp className="mr-2 text-xl text-green-600" />
                +91 8368371597
              </a>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
SideBar.propTypes = {
  username: PropTypes.string,
  accessStatus: PropTypes.string,
  isSidebarOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  isLoggedIn: PropTypes.bool.isRequired,
  verifyToken: PropTypes.func,
  triggerRef: PropTypes.shape({ current: PropTypes.any }).isRequired,
};
