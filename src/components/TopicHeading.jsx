import PropTypes from "prop-types";
import { HomeButton } from "./homepage/HomeControls";

export default function TopicHeading({ topicName, coverage, loading, error, onRetry }) {
  return (
    <header className="mb-1 flex min-w-0 flex-wrap items-baseline justify-between gap-x-5 gap-y-1 pt-3 font-us27 sm:mb-2 sm:pt-5">
      <h1 className="min-w-0 text-xl font-bold tracking-tight text-us27-brand [overflow-wrap:anywhere] sm:text-3xl">
        {topicName}
      </h1>
      {loading ? (
        <p role="status" className="text-xs text-us27-muted sm:text-sm">Loading topic progress…</p>
      ) : error ? (
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 text-xs text-amber-950 sm:text-sm">
          <p>{error}</p>
          {onRetry && <HomeButton variant="text" onClick={onRetry}>Retry progress</HomeButton>}
        </div>
      ) : coverage && (
        <p className="text-xs text-us27-muted tabular-nums sm:text-sm">
          {coverage.attempted} attempted
          {coverage.percent !== null && <> <span aria-hidden="true">·</span> {coverage.percent}% coverage</>}
        </p>
      )}
    </header>
  );
}

TopicHeading.propTypes = {
  topicName: PropTypes.string.isRequired,
  coverage: PropTypes.shape({ attempted: PropTypes.number.isRequired, percent: PropTypes.number.isRequired }),
  loading: PropTypes.bool,
  error: PropTypes.string,
  onRetry: PropTypes.func,
};
