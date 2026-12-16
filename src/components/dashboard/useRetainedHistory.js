import { useEffect, useState } from "react";

export default function useRetainedHistory(openValue) {
  const [retained, setRetained] = useState(openValue);

  useEffect(() => {
    if (openValue) {
      setRetained(openValue);
      return;
    }
    if (!retained) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRetained(null);
      return;
    }
    // Keep the contents mounted through the disclosure's 200 ms exit transition.
    const timeout = window.setTimeout(() => setRetained(null), 230);
    return () => window.clearTimeout(timeout);
  }, [openValue, retained]);

  return openValue || retained;
}
