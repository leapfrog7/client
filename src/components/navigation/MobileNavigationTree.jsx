import PropTypes from "prop-types";
import { NavLink } from "react-router-dom";
import { IoMdArrowDropdown, IoMdArrowDropright } from "react-icons/io";
import { normalizeNavPath } from "./navigationModel";
export default function MobileNavigationTree({
  items,
  expanded,
  onToggle,
  onNavigate,
  activeIds,
  pathname,
  nested = false,
}) {
  return (
    <ul className={"m-0 list-none space-y-1 " + (nested ? "pl-3" : "")}>
      {items.map((item) => {
        const Icon = item.icon,
          active = activeIds.has(item.id),
          open = expanded.has(item.id);
        const classes =
          "flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-200 hover:bg-gray-700 hover:text-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300 " +
          (active ? "bg-gray-700 text-yellow-300" : "");
        return (
          <li key={item.id}>
            {item.submenu ? (
              <>
                <button
                  type="button"
                  id={"mobile-nav-trigger-" + item.id}
                  aria-expanded={open}
                  aria-controls={"mobile-nav-panel-" + item.id}
                  onClick={() => onToggle(item.id)}
                  className={classes}
                  data-active={active || undefined}
                >
                  <Icon aria-hidden="true" className="shrink-0 text-base" />
                  <span className="min-w-0 flex-1">{item.label}</span>
                  {open ? (
                    <IoMdArrowDropdown aria-hidden="true" />
                  ) : (
                    <IoMdArrowDropright aria-hidden="true" />
                  )}
                </button>
                <div hidden={!open} id={"mobile-nav-panel-" + item.id}>
                  <MobileNavigationTree
                    items={item.submenu}
                    expanded={expanded}
                    onToggle={onToggle}
                    onNavigate={onNavigate}
                    activeIds={activeIds}
                    pathname={pathname}
                    nested
                  />
                </div>
              </>
            ) : (
              <NavLink
                to={item.path}
                onClick={onNavigate}
                aria-current={
                  normalizeNavPath(pathname) === normalizeNavPath(item.path)
                    ? "page"
                    : "location"
                }
                className={classes}
              >
                <Icon aria-hidden="true" className="shrink-0 text-base" />
                <span className="min-w-0">{item.label}</span>
              </NavLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}
MobileNavigationTree.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      path: PropTypes.string,
      icon: PropTypes.elementType.isRequired,
      submenu: PropTypes.array,
    }),
  ).isRequired,
  expanded: PropTypes.instanceOf(Set).isRequired,
  onToggle: PropTypes.func.isRequired,
  onNavigate: PropTypes.func.isRequired,
  activeIds: PropTypes.instanceOf(Set).isRequired,
  pathname: PropTypes.string.isRequired,
  nested: PropTypes.bool,
};
