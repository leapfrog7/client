import { pageFrame } from "../layout/pageFrame";
import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { navigation, trailFor } from "./primaryNavigation";
import { normalizeNavPath, DESKTOP_NAV_QUERY } from "./navigationModel";
import useMobileNavigationDialog from "./useMobileNavigationDialog";
import {
  Chevron,
  DestinationLink,
  focus,
  darkFocus,
  link,
  action,
} from "./ui.jsx";
import { ShellAccountActions } from "./AccountMenu";

const topLevelGroups = new Set(navigation.filter((item) => item.submenu).map((item) => item.id));

function NavigationLabel({ item, primary = false }) {
  const Icon = item.icon;
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Icon
        aria-hidden="true"
        focusable="false"
        strokeWidth={1.8}
        className={"shrink-0 " + (primary ? "size-[1.125rem] lg:size-4" : "size-4")}
      />
      <span className="min-w-0 [overflow-wrap:anywhere]">{item.label}</span>
    </span>
  );
}

function Tree({
  items,
  sections,
  route,
  expanded,
  toggle,
  onNavigate,
  scope,
  nested = false,
  columns = false,
  primary = false,
}) {
  if (sections) {
    return (
      <div className="space-y-2">
        {sections.map(({ id, label, items }) => {
          const headingId = scope + "-section-" + id;
          return (
            <section key={id} aria-labelledby={headingId} className="border-t border-slate-200 pt-2 first:border-0 first:pt-0">
              <h2 id={headingId} className="px-3 pt-1 text-xs font-semibold text-us27-muted">
                {label}
              </h2>
              <Tree {...{ items, route, expanded, toggle, onNavigate, scope }} />
            </section>
          );
        })}
      </div>
    );
  }
  const active = new Set(trailFor(route).map((n) => n.id));
  return (
    <ul
      className={
        columns
          ? "grid grid-cols-2 items-start gap-x-6 gap-y-2"
          : nested
            ? "ml-3 border-l border-slate-200 pl-2"
            : "space-y-0.5"
      }
    >
      {items.map((item) => (
        <li
          key={item.id}
          onKeyDown={(e) => {
            if (e.key === "Escape" && item.submenu && expanded.has(item.id)) {
              e.preventDefault();
              e.stopPropagation();
              toggle(item.id);
              document.getElementById(scope + "-trigger-" + item.id)?.focus();
            }
          }}
          className={
            "min-w-0 " +
            (item.id === "current-affairs"
              ? (columns ? "col-span-2 " : "") + "border-t border-slate-200 pt-2"
              : "")
          }
        >
          {item.submenu ? (
            <>
              <button
                type="button"
                id={scope + "-trigger-" + item.id}
                aria-expanded={expanded.has(item.id)}
                aria-controls={scope + "-panel-" + item.id}
                data-active={active.has(item.id) || undefined}
                className={
                  link +
                  " justify-between font-semibold " +
                  (active.has(item.id) ? "bg-yellow-100 text-us27-brand" : "")
                }
                onClick={() => toggle(item.id)}
              >
                <NavigationLabel {...{ item, primary }} />
                <Chevron open={expanded.has(item.id)} />
              </button>
              <div
                hidden={!expanded.has(item.id)}
                id={scope + "-panel-" + item.id}
              >
                <Tree
                  {...{ route, expanded, toggle, onNavigate, scope }}
                  items={item.submenu}
                  sections={item.sections}
                  nested
                />
              </div>
            </>
          ) : (
            <DestinationLink
              {...{ item, onNavigate }}
              data-active={active.has(item.id) || undefined}
              className={
                link +
                (active.has(item.id)
                  ? " bg-yellow-100 font-semibold text-us27-brand"
                  : primary ? " font-semibold" : "")
              }
              aria-current={
                normalizeNavPath(route) === normalizeNavPath(item.path)
                  ? "page"
                  : undefined
              }
            >
              <NavigationLabel {...{ item, primary }} />
            </DestinationLink>
          )}
        </li>
      ))}
    </ul>
  );
}
export function DesktopNavigation({
  route,
  routeKey,
  onNavigate,
  onOpen,
  dismissKey,
}) {
  const root = useRef(null),
    [openPath, setOpenPath] = useState([]),
    [expanded, setExpanded] = useState(new Set());
  const close = useCallback(() => {
    setOpenPath([]);
  }, []);
  useEffect(close, [routeKey, dismissKey, close]);
  useEffect(() => {
    if (!openPath.length) return;
    const outside = (e) => {
      if (!root.current?.contains(e.target)) close();
    };
    const media = matchMedia(DESKTOP_NAV_QUERY),
      resize = () => {
        if (!media.matches) close();
      };
    document.addEventListener("pointerdown", outside);
    media.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      media.removeEventListener("change", resize);
    };
  }, [openPath.length, close]);
  const active = new Set(trailFor(route).map((n) => n.id)),
    opened = openPath[0];
  function navigate(destination) {
    onNavigate?.(destination);
    close();
  }
  function show(item, source) {
    onOpen();
    const rect = document
        .getElementById("desktop-trigger-" + item.id)
        ?.getBoundingClientRect(),
      font = parseFloat(getComputedStyle(document.documentElement).fontSize),
      width = Math.min(
        font * (item.id === "study" ? 52 : 20),
        innerWidth - font * 2,
      );
    const fitsLeft = rect && rect.left + width <= innerWidth - font,
      fitsRight = rect && rect.right - width >= font;
    const preferred = navigation.indexOf(item) > 2 ? "right" : "left";
    const placement =
      preferred === "left" && fitsLeft
        ? "left"
        : preferred === "right" && fitsRight
          ? "right"
          : fitsLeft
            ? "left"
            : fitsRight
              ? "right"
              : "viewport";
    setOpenPath([{ id: item.id, source, placement }]);
    setExpanded(new Set(item.id === "study" ? ["paper-i", "paper-ii"] : []));
  }
  function toggle(id) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }
  return (
    <nav
      aria-label="Primary navigation"
      ref={root}
      id="primary-navigation"
      className="relative hidden border-t border-white/20 lg:block"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          close();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !opened) return;
        e.preventDefault();
        e.stopPropagation();
        const id = opened.id;
        close();
        document.getElementById("desktop-trigger-" + id)?.focus();
      }}
    >
      <ul className={pageFrame + " flex flex-wrap items-center justify-between gap-x-1"}>
        {navigation.map((item) => {
          const isActive = active.has(item.id);
          const primaryClass =
            action + " border-b-2 px-1 lg:px-2 " + darkFocus + " " +
            (isActive
              ? "border-us27-accent text-us27-accent"
              : "border-transparent text-white hover:bg-white/10 hover:text-us27-accent");

          if (!item.submenu) {
            return (
              <li key={item.id} onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && opened) close();
              }}>
                <DestinationLink
                  id={"desktop-link-" + item.id}
                  item={item}
                  onNavigate={navigate}
                  data-active={isActive || undefined}
                  aria-current={normalizeNavPath(route) === normalizeNavPath(item.path) ? "page" : undefined}
                  className={primaryClass + " no-underline"}
                >
                  <NavigationLabel item={item} primary />
                </DestinationLink>
              </li>
            );
          }

          return (
            <li
              key={item.id}
              className={
                opened?.id === item.id && opened.placement === "viewport"
                  ? "static"
                  : "relative"
              }
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && opened?.id !== item.id)
                  show(item, "hover");
              }}
              onPointerLeave={() => {
                if (
                  opened?.id === item.id &&
                  opened.source === "hover" &&
                  !document.activeElement?.closest("#desktop-item-" + item.id)
                )
                  close();
              }}
              id={"desktop-item-" + item.id}
            >
              <button
                type="button"
                id={"desktop-trigger-" + item.id}
                aria-expanded={opened?.id === item.id}
                aria-controls={"desktop-panel-" + item.id}
                data-active={active.has(item.id) || undefined}
                className={primaryClass}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowDown") return;
                  event.preventDefault();
                  if (opened?.id !== item.id) show(item, "explicit");
                  window.requestAnimationFrame(() => {
                    document.getElementById("desktop-panel-" + item.id)
                      ?.querySelector("button, a")?.focus();
                  });
                }}
                onClick={(e) => {
                  e.currentTarget.focus({ preventScroll: true });
                  opened?.id === item.id && opened.source === "explicit"
                    ? close()
                    : show(item, "explicit");
                }}
              >
                <NavigationLabel item={item} primary />
                <Chevron open={opened?.id === item.id} />
              </button>
              <div
                hidden={opened?.id !== item.id}
                id={"desktop-panel-" + item.id}
                className={
                  "absolute top-full z-30 pt-1 " +
                  (opened?.placement === "viewport"
                    ? "left-4"
                    : opened?.placement === "right"
                      ? "right-0"
                      : "left-0") +
                  " " +
                  (item.id === "study"
                    ? "w-[min(52rem,calc(100vw-2rem))]"
                    : "w-80 max-w-[calc(100vw-2rem)]")
                }
              >
                <div className="max-h-[min(34rem,calc(100dvh-12rem))] overflow-y-auto rounded-lg border border-slate-200 bg-white p-3 shadow-md">
                  {!item.sections && (
                    <p className="mb-2 border-b border-slate-200 px-3 pb-2 text-sm font-semibold text-us27-brand">
                      {item.label}
                    </p>
                  )}
                  <Tree
                    items={item.submenu}
                    sections={item.sections}
                    {...{ route, expanded, toggle }}
                    onNavigate={navigate}
                    scope="desktop-tree"
                    columns={item.id === "study"}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
export function MobileNavigation({
  open,
  onClose,
  triggerRef,
  route,
  routeKey,
  onNavigate,
  isLoggedIn,
  username,
  accessStatus,
  verifyToken,
}) {
  const dialogRef = useRef(null),
    closeRef = useRef(null),
    trail = useMemo(() => trailFor(route), [route]),
    [expanded, setExpanded] = useState(new Set());
  useMobileNavigationDialog({
    open,
    onClose,
    dialogRef,
    initialFocusRef: closeRef,
    triggerRef,
    routeKey,
  });
  useEffect(() => {
    if (open)
      setExpanded(new Set(trail.filter((n) => n.submenu).map((n) => n.id)));
  }, [open, trail]);
  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (topLevelGroups.has(id)) {
          for (const group of topLevelGroups) next.delete(group);
        }
        next.add(id);
      }
      return next;
    });
  return (
    <dialog
      ref={dialogRef}
      id="mobile-navigation"
      aria-label="Mobile navigation"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 font-us27 m-0 h-[100dvh] max-h-none w-full max-w-none border-0 bg-transparent p-0 text-slate-900 backdrop:bg-slate-950/50 lg:hidden"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-md">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <p className="text-base font-semibold text-us27-brand">
            Explore UnderSigned
          </p>
          <button
            type="button"
            ref={closeRef}
            onClick={onClose}
            aria-label="Close menu"
            className={action + " " + focus}
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
          <nav aria-label="Mobile primary navigation">
            <Tree
              items={navigation}
              {...{ route, expanded, toggle }}
              onNavigate={(p) => {
                onNavigate?.(p);
                onClose();
              }}
              scope="mobile"
              primary
            />
          </nav>
          <section
            aria-label="Account actions in mobile menu"
            className="mt-3 border-t border-slate-200 pt-3"
          >
            <ShellAccountActions
              {...{ isLoggedIn, username, accessStatus, verifyToken }}
              onNavigate={onClose}
            />
          </section>
        </div>
      </div>
    </dialog>
  );
}

NavigationLabel.propTypes = {
  item: PropTypes.shape({
    icon: PropTypes.elementType.isRequired,
    label: PropTypes.string.isRequired,
  }).isRequired,
  primary: PropTypes.bool,
};

Tree.propTypes = {
  items: PropTypes.array.isRequired,
  sections: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    items: PropTypes.array.isRequired,
  })),
  route: PropTypes.string.isRequired,
  expanded: PropTypes.instanceOf(Set).isRequired,
  toggle: PropTypes.func.isRequired,
  onNavigate: PropTypes.func,
  scope: PropTypes.string.isRequired,
  nested: PropTypes.bool,
  columns: PropTypes.bool,
  primary: PropTypes.bool,
};
DesktopNavigation.propTypes = {
  route: PropTypes.string.isRequired,
  routeKey: PropTypes.string,
  onNavigate: PropTypes.func,
  onOpen: PropTypes.func.isRequired,
  dismissKey: PropTypes.number,
};
MobileNavigation.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  triggerRef: PropTypes.shape({ current: PropTypes.any }).isRequired,
  route: PropTypes.string.isRequired,
  routeKey: PropTypes.string,
  onNavigate: PropTypes.func,
  isLoggedIn: PropTypes.bool.isRequired,
  username: PropTypes.string,
  accessStatus: PropTypes.string,
  verifyToken: PropTypes.func,
};
