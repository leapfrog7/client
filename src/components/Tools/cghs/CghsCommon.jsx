import { useId } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  FiSearch,
  FiX,
  FiArrowLeft,
  FiArrowRight,
  FiList,
  FiMapPin,
  FiChevronDown,
} from "react-icons/fi";

export function CghsPageHeader({ current, title, description }) {
  const Icon = current === "rates" ? FiList : FiMapPin;
  return (
    <header className="mb-3 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-indigo-700 shadow-sm">
          <Icon size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1
            tabIndex={-1}
            className="!font-sans text-[17px] font-semibold leading-6 tracking-tight text-slate-950 sm:text-xl"
          >
            {title}
          </h1>
          <p className="mt-0.5 max-w-xl text-[11px] leading-4 text-slate-500 sm:text-xs">
            {description}
          </p>
        </div>
      </div>
      <nav
        aria-label="CGHS tools"
        className="grid shrink-0 grid-cols-2 gap-1 rounded-xl border border-slate-200/70 bg-slate-100/80 p-1 text-xs font-semibold sm:w-[19rem]"
      >
        {[
          { key: "rates", label: "Package rates", Icon: FiList },
          { key: "units", label: "Hospitals & labs", Icon: FiMapPin },
        ].map(({ key, label, Icon: ToolIcon }) => (
          <Link
            key={key}
            to={"/pages/public/cghs-" + key}
            aria-current={current === key ? "page" : undefined}
            className={
              "flex min-h-8 items-center justify-center gap-1.5 rounded-lg px-2 text-center transition-colors motion-reduce:transition-none " +
              (current === key
                ? "bg-white text-indigo-800 shadow-sm ring-1 ring-slate-200/60"
                : "text-slate-500 hover:bg-white/60 hover:text-slate-900")
            }
          >
            <ToolIcon aria-hidden="true" size={13} />
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
CghsPageHeader.propTypes = {
  current: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
};
export function CghsSearch({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  compact = false,
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className={
          compact
            ? "sr-only"
            : "mb-1.5 block text-sm font-semibold text-slate-700"
        }
      >
        {label}
      </label>
      <div className="relative">
        <FiSearch
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-describedby={hint ? id + "-hint" : undefined}
          className="min-h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-11 text-base text-slate-950 [&::-webkit-search-cancel-button]:appearance-none placeholder:text-xs sm:placeholder:text-sm focus:border-indigo-300 focus:bg-white"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={"Clear " + label.toLowerCase()}
            className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:text-indigo-700"
          >
            <FiX size={19} />
          </button>
        ) : null}
      </div>
      {hint ? (
        <p
          id={id + "-hint"}
          className="mt-1.5 text-xs leading-5 text-slate-500"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
CghsSearch.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  hint: PropTypes.string,
  compact: PropTypes.bool,
};
export function CghsPagination({
  page,
  totalPages,
  onChange,
  disabled = false,
  label = "Results pages",
}) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label={label}
      className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs"
    >
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
        className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-indigo-800 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <FiArrowLeft aria-hidden="true" />
        Previous
      </button>
      <span className="text-center text-xs tabular-nums text-slate-600 sm:text-sm">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-indigo-800 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <FiArrowRight aria-hidden="true" />
      </button>
    </nav>
  );
}
CghsPagination.propTypes = {
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  label: PropTypes.string,
};
export function CghsNotice({ title, children, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
    >
      <p className="font-semibold">{title}</p>
      {children ? <p className="mt-1 leading-6">{children}</p> : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 min-h-11 rounded-lg border border-amber-300 bg-white px-4 py-2 font-semibold"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}
CghsNotice.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
  onRetry: PropTypes.func,
};
export function CghsLoading({ message = "Loading results…" }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600"
    >
      <span
        className="mr-2 inline-block h-3 w-3 animate-pulse motion-reduce:animate-none rounded-full bg-indigo-400"
        aria-hidden="true"
      />
      {message}
    </div>
  );
}
CghsLoading.propTypes = { message: PropTypes.string };

export function CghsSelect({ id, label, value, onChange, options }) {
  const generatedId = useId(),
    inputId = id || generatedId;
  return (
    <div className="cghs-compact-select relative min-w-0">
      <label
        htmlFor={inputId}
        className="pointer-events-none absolute left-3 top-1 z-10 text-[11px] font-medium leading-4 text-slate-500"
      >
        {label}
      </label>
      <select
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full min-w-0 appearance-none rounded-lg border border-slate-200 bg-slate-50/60 pb-1 pl-3 pr-7 pt-4 text-[13px] font-medium leading-5 focus:border-indigo-300 focus:bg-white text-slate-950"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        className="pointer-events-none absolute right-2 top-6 text-slate-500"
        size={15}
        aria-hidden="true"
      />
    </div>
  );
}
CghsSelect.propTypes = {
  id: PropTypes.string,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
};
export function UnitTypeFilter({ value, onChange }) {
  return (
    <CghsSelect
      label="Centre type"
      value={value}
      onChange={onChange}
      options={[
        { value: "", label: "All centres" },
        { value: "Hospital", label: "Hospitals" },
        { value: "Lab", label: "Labs" },
      ]}
    />
  );
}
UnitTypeFilter.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  compact: PropTypes.bool,
};
