import { useEffect, useMemo, useRef, useState } from "react";

export function usePdfTask() {
  const mounted = useRef(true);
  const current = useRef(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      current.current?.controller.abort();
      current.current = null;
    };
  }, []);
  return useMemo(
    () => ({
      isBusy: () => Boolean(current.current),
      begin: () => {
        if (!mounted.current || current.current) return null;
        const controller = new AbortController();
        const task = {
          controller,
          signal: controller.signal,
          active: () =>
            mounted.current &&
            current.current === task &&
            !controller.signal.aborted,
          check: () => {
            if (!task.active())
              throw new DOMException("Processing cancelled.", "AbortError");
          },
          finish: () => {
            if (current.current !== task) return false;
            current.current = null;
            return mounted.current;
          },
        };
        current.current = task;
        return task;
      },
      cancel: () => current.current?.controller.abort(),
    }),
    [],
  );
}

export function usePdfObjectUrl(blob) {
  const [entry, setEntry] = useState(null);
  useEffect(() => {
    if (!blob) {
      setEntry(null);
      return;
    }
    const url = URL.createObjectURL(blob);
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return entry?.blob === blob ? entry.url : null;
}
