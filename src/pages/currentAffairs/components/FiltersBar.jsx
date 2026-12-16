import PropTypes from "prop-types";
const types = [
  { label: "All", value: "" },
  { label: "PIB", value: "PIB" },
  { label: "Misc", value: "MISC" },
];
export default function FiltersBar({ selectedType, onTypeChange }) {
  return (
    <div
      role="group"
      aria-label="Article source"
      className="flex min-w-0 flex-wrap items-center gap-1"
    >
      <span className="w-full text-xs font-medium text-slate-600">Source</span>
      {types.map(({ label, value }) => (
        <button
          key={value || "all"}
          type="button"
          aria-pressed={selectedType === value}
          onClick={() => onTypeChange(value)}
          className={
            "min-h-[44px] rounded-md px-2.5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand " +
            (selectedType === value
              ? "bg-us27-brand/5 text-us27-brand"
              : "text-slate-600 hover:bg-slate-100")
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}
FiltersBar.propTypes = {
  selectedType: PropTypes.string,
  onTypeChange: PropTypes.func.isRequired,
};
