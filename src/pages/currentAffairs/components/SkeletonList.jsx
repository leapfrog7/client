export default function SkeletonList() {
  return (
    <div aria-label="Loading articles" role="status" className="min-w-0">
      <span className="sr-only">Loading articles...</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="border-b border-slate-200 py-4 motion-safe:animate-pulse"
        >
          <div className="h-3 w-24 rounded bg-slate-100" />
          <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
