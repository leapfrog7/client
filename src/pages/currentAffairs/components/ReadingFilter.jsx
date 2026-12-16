import PropTypes from "prop-types";
const options = [
  { value: "all", label: "All", name: "All reading statuses" },
  { value: "unread", label: "Unread", name: "Unread articles" },
  { value: "read", label: "Read", name: "Read articles" },
];
export default function ReadingFilter({ value, onChange, available }) {
  if (!available) return null;
  return (
    <div
      role="group"
      aria-label="Reading status"
      className="flex min-w-0 flex-wrap items-center gap-1"
    >
      <span className="w-full text-xs font-medium text-slate-600">Reading status</span>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-label={option.name}
          aria-pressed={value === option.value}
          onClick={() => value !== option.value && onChange(option.value)}
          className={
            "min-h-[44px] rounded-md px-2.5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand " +
            (value === option.value
              ? "bg-us27-brand/5 text-us27-brand"
              : "text-slate-600 hover:bg-slate-100")
          }
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
ReadingFilter.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  available: PropTypes.bool.isRequired,
};
