import PropTypes from "prop-types";
import { HomeButton } from "../homepage/HomeControls";

export function HistoryStatus({ loading, error, retry, label }) {
  if (loading) return <p role="status" className="text-sm text-us27-muted">Loading {label}…</p>;
  if (!error) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <p role="status" className="text-sm text-us27-muted">Couldn’t load {label}.</p>
      <HomeButton variant="text" className="!text-sm" onClick={retry}>Retry</HomeButton>
    </div>
  );
}

export function HistoryPagination({
  label, page, previous, next, loading, onChange, previousLabel = "Previous", nextLabel = "Next",
}) {
  return (
    <nav aria-label={label} className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-us27-line pt-2.5">
      <HomeButton className="!px-2.5 !text-sm" disabled={loading || !previous} onClick={() => onChange(-1)}>{previousLabel}</HomeButton>
      <span className="text-xs font-medium tabular-nums text-us27-muted" aria-live="polite">Page {page}</span>
      <HomeButton className="!px-2.5 !text-sm" disabled={loading || !next} onClick={() => onChange(1)}>{nextLabel}</HomeButton>
    </nav>
  );
}

HistoryStatus.propTypes = {
  loading: PropTypes.bool.isRequired, error: PropTypes.bool.isRequired, retry: PropTypes.func.isRequired, label: PropTypes.string.isRequired,
};
HistoryPagination.propTypes = {
  label: PropTypes.string.isRequired, page: PropTypes.number.isRequired, previous: PropTypes.bool.isRequired,
  next: PropTypes.bool.isRequired, loading: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired,
  previousLabel: PropTypes.string, nextLabel: PropTypes.string,
};
