export const DESKTOP_NAV_QUERY = "(min-width: 1024px)";
export function normalizeNavPath(value = "/") {
  const path = String(value).split(/[?#]/, 1)[0].replace(/\/+$/, "");
  return (path || "/").toLowerCase();
}
export function navPathMatches(current, target) {
  const path = normalizeNavPath(current),
    destination = normalizeNavPath(target);
  return (
    path === destination ||
    (destination !== "/" && path.startsWith(destination + "/"))
  );
}
export function activeNavigationTrail(items, pathname) {
  let best = [],
    bestLength = -1;
  const visit = (nodes, parents) =>
    nodes.forEach((item) => {
      const trail = [...parents, item];
      if (
        item.path &&
        navPathMatches(pathname, item.path) &&
        normalizeNavPath(item.path).length > bestLength
      ) {
        best = trail;
        bestLength = normalizeNavPath(item.path).length;
      }
      if (item.submenu) visit(item.submenu, trail);
    });
  visit(items, []);
  return best;
}
