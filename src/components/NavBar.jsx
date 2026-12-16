import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { IoChevronForward, IoChevronDown } from "react-icons/io5";
import { primaryNavigation as navItems } from "./navigation/primaryNavigation";
import {
  activeNavigationTrail,
  DESKTOP_NAV_QUERY,
  normalizeNavPath,
} from "./navigation/navigationModel";
export default function NavBar() {
  const location = useLocation(),
    root = useRef(null),
    [openPath, setOpenPath] = useState([]);
  const activeIds = useMemo(
    () =>
      new Set(
        activeNavigationTrail(navItems, location.pathname).map(
          (item) => item.id,
        ),
      ),
    [location.pathname],
  );
  const closeAll = useCallback(() => setOpenPath([]), []);
  useEffect(closeAll, [location.key, closeAll]);
  useEffect(() => {
    if (!openPath.length) return;
    const outside = (event) => {
      if (!root.current?.contains(event.target)) closeAll();
    };
    const desktop = window.matchMedia(DESKTOP_NAV_QUERY),
      resized = () => {
        if (!desktop.matches) closeAll();
      };
    document.addEventListener("pointerdown", outside);
    desktop.addEventListener("change", resized);
    return () => {
      document.removeEventListener("pointerdown", outside);
      desktop.removeEventListener("change", resized);
    };
  }, [openPath.length, closeAll]);
  const closeFrom = (depth) =>
    setOpenPath((current) => current.slice(0, depth));
  const toggle = (id, depth) =>
    setOpenPath((current) =>
      current[depth]?.id === id && current[depth]?.source === "explicit"
        ? current.slice(0, depth)
        : [...current.slice(0, depth), { id, source: "explicit" }],
    );
  const hover = (event, id, depth) => {
    if (event.pointerType !== "mouse") return;
    setOpenPath((current) =>
      current[depth]?.id === id
        ? current
        : [...current.slice(0, depth), { id, source: "hover" }],
    );
  };
  const leave = (event, id, depth) => {
    if (event.currentTarget.contains(document.activeElement)) return;
    setOpenPath((current) =>
      current[depth]?.id === id && current[depth]?.source === "hover"
        ? current.slice(0, depth)
        : current,
    );
  };
  const render = (items, depth = 0) =>
    items.map((item) => {
      const Icon = item.icon,
        open = openPath[depth]?.id === item.id,
        active = activeIds.has(item.id);
      const top = depth === 0,
        classes =
          (top
            ? "flex min-h-11 items-center gap-2 rounded-md px-1 py-1 text-sm lg:px-3 "
            : "flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ") +
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 " +
          (top
            ? active
              ? "text-yellow-300 hover:text-yellow-400"
              : "text-white hover:text-yellow-400"
            : active
              ? "bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
              : "text-slate-700 hover:bg-slate-50");
      return (
        <li
          key={item.id}
          className="relative"
          onPointerEnter={(event) =>
            depth === 0 && item.submenu && hover(event, item.id, depth)
          }
          onPointerLeave={(event) =>
            depth === 0 && item.submenu && leave(event, item.id, depth)
          }
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              closeFrom(depth);
          }}
        >
          {item.submenu ? (
            <>
              <button
                type="button"
                id={"desktop-nav-trigger-" + item.id}
                aria-expanded={open}
                aria-controls={"desktop-nav-panel-" + item.id}
                onClick={() => toggle(item.id, depth)}
                className={classes}
                data-active={active || undefined}
              >
                <Icon aria-hidden="true" className="shrink-0" />
                <span className={top ? "whitespace-nowrap" : undefined}>
                  {item.label}
                </span>
                {top ? (
                  <IoChevronDown
                    aria-hidden="true"
                    className={
                      "ml-1 motion-safe:transition-transform " +
                      (open ? "rotate-180" : "")
                    }
                  />
                ) : (
                  <IoChevronForward
                    aria-hidden="true"
                    className={"ml-auto " + (open ? "rotate-90" : "")}
                  />
                )}
              </button>
              <div
                hidden={!open}
                id={"desktop-nav-panel-" + item.id}
                className={
                  top
                    ? "absolute top-full z-30 w-80 max-w-[calc(100vw-2rem)] pt-2 " +
                      (item.id === "utilities" ? "right-0" : "left-0")
                    : "pl-3"
                }
              >
                <ul
                  className={
                    top
                      ? "m-0 max-h-[calc(100dvh-9rem)] list-none overflow-y-auto rounded-xl bg-white p-2 shadow-xl ring-1 ring-black/5"
                      : "m-0 list-none border-l border-slate-200 p-1"
                  }
                >
                  {render(item.submenu, depth + 1)}
                </ul>
              </div>
            </>
          ) : (
            <NavLink
              to={item.path}
              onClick={closeAll}
              aria-current={
                normalizeNavPath(location.pathname) ===
                normalizeNavPath(item.path)
                  ? "page"
                  : "location"
              }
              className={classes}
            >
              <Icon aria-hidden="true" className="shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          )}
        </li>
      );
    });
  return (
    <div
      ref={root}
      id="primary-navigation"
      className="z-20 hidden items-center py-1 md:flex"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !openPath.length) return;
        event.preventDefault();
        event.stopPropagation();
        const last = openPath[openPath.length - 1];
        setOpenPath((current) => current.slice(0, -1));
        document.getElementById("desktop-nav-trigger-" + last.id)?.focus();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeAll();
      }}
    >
      <ul className="m-0 flex w-full list-none items-center justify-between gap-1 p-0 lg:justify-start lg:gap-4">
        {render(navItems)}
      </ul>
    </div>
  );
}
