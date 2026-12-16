const locks = new WeakMap();
function acquire(element) {
  if (!element) return () => {};
  let state = locks.get(element);
  if (!state) {
    state = {
      count: 0,
      alreadyLocked: element.classList.contains("overflow-hidden"),
    };
    locks.set(element, state);
  }
  state.count += 1;
  element.classList.add("overflow-hidden");
  let released = false;
  return () => {
    if (released) return;
    released = true;
    state.count -= 1;
    if (state.count === 0) {
      if (!state.alreadyLocked) element.classList.remove("overflow-hidden");
      locks.delete(element);
    }
  };
}
export function acquireNavigationScrollLock(owner = globalThis.document) {
  const releaseBody = acquire(owner?.body),
    releaseRoot = acquire(owner?.documentElement);
  return () => {
    releaseBody();
    releaseRoot();
  };
}
