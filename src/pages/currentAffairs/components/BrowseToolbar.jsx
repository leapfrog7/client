import PropTypes from "prop-types";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, Bookmark, Circle, Search, X } from "lucide-react";
import { searchTerm } from "../hooks/useAffairsFeed";
import { HomeButton } from "../../../components/homepage/HomeControls";
import MonthPicker from "./MonthPicker";
import SearchBar from "./SearchBar";
import BrowseFilters from "./BrowseFilters";

const viewClass =
  "inline-flex min-h-[44px] min-w-0 items-center justify-center gap-1 rounded-md px-[6px] text-sm font-semibold leading-tight [overflow-wrap:anywhere] focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand sm:gap-2 sm:px-3 ";
const activeView = "bg-us27-brand/10 text-us27-brand";
const inactiveView = "text-slate-700 hover:bg-white/70";
const mobileAction = "inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-us27-brand hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand sm:hidden";

function AppliedFilter({ label, clear, mobileOnly = false }) {
  return (
    <li className={"min-w-0 max-w-full " + (mobileOnly ? "sm:hidden" : "")}>
      <button type="button" aria-label={"Clear " + label} onClick={clear}
        className="inline-flex min-h-11 max-w-full min-w-0 items-center gap-1.5 rounded-lg bg-us27-brand/5 px-2.5 text-xs font-semibold text-us27-brand hover:bg-us27-brand/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand">
        <span className="min-w-0 truncate">{label}</span>
        <X size={14} className="shrink-0" aria-hidden="true" />
      </button>
    </li>
  );
}

AppliedFilter.propTypes = {
  label: PropTypes.string.isRequired,
  clear: PropTypes.func.isRequired,
  mobileOnly: PropTypes.bool,
};

export default function BrowseToolbar({
  months,
  monthKey,
  monthTitle,
  monthsLoading,
  onMonthChange,
  type,
  onTypeChange,
  bookmarkCount,
  search,
  onSearchChange,
  onClearSearch,
  readMode = "all",
  onReadModeChange,
  revisionAvailable = false,
  priorityAvailable = false,
  priority = "",
  onPriorityChange,
}) {
  const saved = type === "__BOOKMARKS__";
  const [searchOpen, setSearchOpen] = useState(false);
  const input = useRef(null);
  const searchTrigger = useRef(null);
  const filterTrigger = useRef(null);
  const source = !saved && type ? (type === "MISC" ? "Misc" : type) : "";
  const status = revisionAvailable && readMode !== "all" ? (readMode === "unread" ? "Unread only" : "Read only") : "";
  const query = !searchOpen && searchTerm(search);
  const highPriority = priorityAvailable && priority === "HIGH";
  const showSavedUnread = saved && revisionAvailable && readMode === "all";

  function showSearch() {
    flushSync(() => setSearchOpen(true));
    input.current?.focus();
  }

  function closeSearch() {
    flushSync(() => setSearchOpen(false));
    searchTrigger.current?.focus();
  }
  return (
    <section aria-label="Browse current affairs" className="min-w-0">
      <MonthPicker
        months={months}
        selectedMonthKey={saved ? null : monthKey}
        onChange={onMonthChange}
        loading={monthsLoading}
      />
      <div role="group" aria-label="Article controls" className="mt-2 flex min-w-0 items-start gap-[6px] sm:gap-3">
        <div
          role="group"
          aria-label="Article views"
          className={(searchOpen ? "hidden sm:inline-flex" : "inline-flex") + " min-w-0 rounded-lg bg-slate-100 sm:shrink-0"}
        >
          <button
            type="button"
            aria-pressed={!saved}
            onClick={() => saved && onTypeChange("")}
            className={viewClass + (!saved ? activeView : inactiveView)}
          >
            Articles
          </button>
          <button
            type="button"
            aria-pressed={saved}
            onClick={() => !saved && onTypeChange("__BOOKMARKS__")}
            className={viewClass + (saved ? activeView : inactiveView)}
          >
            <Bookmark aria-hidden="true" size={14} className="hidden sm:block" />
            Saved
            {bookmarkCount > 0 && (
              <span className="hidden text-xs tabular-nums text-slate-600 sm:inline">
                {bookmarkCount}
              </span>
            )}
          </button>
        </div>
        {searchOpen && (
          <button type="button" aria-label="Close search" onClick={closeSearch} className={mobileAction}>
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
        )}
        <SearchBar
          className={searchOpen ? "" : "hidden sm:block"}
          inputRef={input}
          onKeyDown={(event) => {
            if (searchOpen && !event.nativeEvent.isComposing && ["Escape", "Enter"].includes(event.key)) {
              event.preventDefault();
              closeSearch();
            }
          }}
          value={search}
          onChange={onSearchChange}
          onClear={onClearSearch}
          disabled={monthsLoading || !monthKey}
          saved={saved}
          monthTitle={monthTitle}
        />
        {!searchOpen && (
          <button
            ref={searchTrigger}
            type="button"
            disabled={monthsLoading || !monthKey}
            aria-label={query ? "Search articles, query applied" : "Search articles"}
            onClick={showSearch}
            className={mobileAction + " ml-auto disabled:opacity-50" + (query ? " bg-us27-brand/5" : "")}
          >
            <Search size={18} aria-hidden="true" />
          </button>
        )}
        <div className={searchOpen ? "hidden sm:block" : ""}>
          <BrowseFilters
            triggerRef={filterTrigger}
            saved={saved}
            type={type}
            onTypeChange={onTypeChange}
            readMode={readMode}
            onReadModeChange={onReadModeChange}
            revisionAvailable={revisionAvailable}
            priorityAvailable={priorityAvailable}
            priority={priority}
            onPriorityChange={onPriorityChange}
          />
        </div>
      </div>
      {(showSavedUnread || source || status || highPriority || query) && (
        <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
          {showSavedUnread && (
            <HomeButton type="button" className="!gap-1.5 !px-2.5 !text-xs" onClick={() => {
              filterTrigger.current?.focus();
              onReadModeChange("unread");
            }}>
              <Circle size={14} className="shrink-0" aria-hidden="true" /> Unread only
            </HomeButton>
          )}
          {(source || status || highPriority || query) && (
            <ul role="list" aria-label="Applied article filters" className={"flex min-w-0 flex-wrap gap-1.5 " + (!source && !status && !highPriority ? "sm:hidden" : "")}>
              {source && <AppliedFilter label={source} clear={() => {
                filterTrigger.current?.focus();
                onTypeChange("");
              }} />}
              {status && <AppliedFilter label={status} clear={() => {
                filterTrigger.current?.focus();
                onReadModeChange("all");
              }} />}
              {highPriority && <AppliedFilter label="High priority" clear={() => {
                filterTrigger.current?.focus();
                onPriorityChange("");
              }} />}
              {query && <AppliedFilter label={"Search: " + query} mobileOnly clear={() => {
                searchTrigger.current?.focus();
                onClearSearch();
              }} />}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

BrowseToolbar.propTypes = {
  months: PropTypes.array.isRequired,
  monthKey: PropTypes.string.isRequired,
  monthTitle: PropTypes.string.isRequired,
  monthsLoading: PropTypes.bool.isRequired,
  onMonthChange: PropTypes.func.isRequired,
  type: PropTypes.string.isRequired,
  onTypeChange: PropTypes.func.isRequired,
  bookmarkCount: PropTypes.number,
  search: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  onClearSearch: PropTypes.func.isRequired,
  readMode: PropTypes.string,
  onReadModeChange: PropTypes.func.isRequired,
  revisionAvailable: PropTypes.bool,
  priorityAvailable: PropTypes.bool,
  priority: PropTypes.string,
  onPriorityChange: PropTypes.func.isRequired,
};
