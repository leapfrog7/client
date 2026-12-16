import { useEffect, useState } from "react";
import useAffairsFeed, { searchTerm } from "./useAffairsFeed";
import useRevisionFeed from "./useRevisionFeed";
export default function useCurrentAffairsFeed(options) {
  const key = JSON.stringify([
    options.owner,
    options.token,
    options.monthKey,
    options.type,
    options.priority,
    searchTerm(options.search),
  ]);
  const [fallback, setFallback] = useState(null),
    regular = fallback === key;
  const modern = useRevisionFeed({
    ...options,
    enabled: options.revisionAvailable === true && !regular,
  });
  const legacy = useAffairsFeed({
    ...options,
    monthKey:
      options.revisionAvailable === false || regular ? options.monthKey : "",
  });
  useEffect(() => {
    if (
      options.revisionAvailable === true &&
      options.readMode === "all" && !options.priority &&
      [404, 413].includes(modern.error?.status)
    )
      setFallback(key);
  }, [options.revisionAvailable, options.readMode, options.priority, modern.error?.status, key]);
  if (options.revisionAvailable !== true) return legacy;
  if (regular)
    return {
      ...legacy,
      revisionNotice:
        "Revision filters are unavailable for this selection. Regular browsing remains available.",
    };
  return { ...modern, useLegacy: () => setFallback(key) };
}
