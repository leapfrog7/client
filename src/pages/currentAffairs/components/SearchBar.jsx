import PropTypes from "prop-types";
import { Search, X } from "lucide-react";

export default function SearchBar({
  value,
  onChange,
  onClear,
  disabled,
  saved = false,
  monthTitle = "",
  className = "",
  inputRef,
  onKeyDown,
}) {
  const trimmed = value.trim();
  return (
    <div className={"min-w-0 flex-1 sm:max-w-xl " + className}>
      <div className="flex min-h-[44px] min-w-0 items-center gap-[6px] rounded-lg bg-white ring-1 ring-inset ring-slate-300 pl-[8px] focus-within:ring-2 focus-within:ring-us27-brand sm:gap-2 sm:pl-3">
        <Search
          aria-hidden="true"
          size={15}
          className="hidden shrink-0 text-slate-500 min-[360px]:block"
        />
        <input
          ref={inputRef}
          onKeyDown={onKeyDown}
          aria-label="Search current affairs"
          aria-describedby="affairs-search-scope"
          type="search"
          enterKeyHint="search"
          maxLength={300}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          placeholder={saved ? "Search saved articles" : "Search this month"}
          className="min-h-[44px] w-full min-w-0 flex-1 appearance-none bg-transparent py-1 text-base text-slate-900 outline-none placeholder:text-slate-500 disabled:cursor-wait sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label="Clear search"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand sm:min-w-[44px]"
          >
            <X aria-hidden="true" size={15} />
          </button>
        ) : (
          <span className="w-1" aria-hidden="true" />
        )}
      </div>
      <p
        id="affairs-search-scope"
        className={trimmed && trimmed.length < 3 ? "mt-1 text-xs leading-5 text-slate-600" : "sr-only"}
      >
        {trimmed && trimmed.length < 3 && "Enter at least 3 characters. "}
        {saved ? "Search saved articles across all months." : "Search articles in " + (monthTitle || "the selected month") + "."}
      </p>
    </div>
  );
}

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  saved: PropTypes.bool,
  monthTitle: PropTypes.string,
  className: PropTypes.string,
  inputRef: PropTypes.object,
  onKeyDown: PropTypes.func,
};
