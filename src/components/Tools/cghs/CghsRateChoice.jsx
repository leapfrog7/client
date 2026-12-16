import PropTypes from "prop-types";
import { FiMinus, FiPlus } from "react-icons/fi";
import { MAX_ESTIMATE_QUANTITY } from "./cghsUtils";
export default function CghsRateChoice({
  available,
  selected,
  text,
  context,
  wardLabel,
  facilityLabel,
  showWard,
  quantity,
  onToggle,
  onQuantityChange,
}) {
  const addLabel = selected
    ? "Increase quantity for " +
      context +
      " " +
      text +
      "; " +
      quantity +
      " selected"
    : "Include " + context + " " + text + " in estimate";
  return (
    <div
      className={
        "grid min-h-9 min-w-0 grid-cols-[5.5rem_minmax(0,1fr)_5.5rem] items-center gap-2 rounded-lg px-1.5 " +
        (selected ? "bg-indigo-50/70 " : "") +
        (showWard
          ? "border border-slate-200 py-1 sm:grid-cols-[minmax(0,1fr)_5.5rem]"
          : "lg:grid-cols-[minmax(0,1fr)_5.5rem]")
      }
    >
      <div className={"min-w-0 " + (showWard ? "sm:col-span-2" : "lg:sr-only")}>
        <span className="block text-xs font-medium leading-4 text-slate-500">
          {showWard ? wardLabel : facilityLabel}
        </span>
      </div>
      <span
        className={
          "block min-w-0 break-words text-right text-[13px] font-semibold leading-4 tabular-nums " +
          (available ? "text-slate-950" : "text-slate-500")
        }
      >
        {text}
      </span>
      <div
        role="group"
        aria-label={"Quantity controls for " + context}
        className={
          "inline-flex shrink-0 items-center justify-self-end rounded-md " +
          (selected ? "border border-indigo-200 bg-indigo-50" : "")
        }
      >
        {selected ? (
          <button
            type="button"
            aria-label={
              quantity === 1
                ? "Remove from estimate: " + context
                : "Decrease quantity for " + context
            }
            title={
              quantity === 1 ? "Remove from estimate" : "Decrease quantity"
            }
            onClick={() =>
              quantity === 1 ? onToggle() : onQuantityChange(quantity - 1)
            }
            className="flex h-8 w-8 items-center justify-center rounded-l-md text-indigo-800 hover:bg-indigo-100"
          >
            <FiMinus aria-hidden="true" size={12} />
          </button>
        ) : null}
        <button
          type="button"
          aria-label={addLabel}
          title={
            !available
              ? "Rate not listed"
              : selected
                ? "Add another (" + quantity + " selected)"
                : "Add to estimate"
          }
          disabled={
            !available || (selected && quantity >= MAX_ESTIMATE_QUANTITY)
          }
          onClick={() =>
            selected ? onQuantityChange(quantity + 1) : onToggle()
          }
          className={
            "flex h-8 min-w-8 items-center justify-center gap-0.5 px-1.5 text-xs leading-4 font-semibold tabular-nums disabled:cursor-not-allowed disabled:opacity-40 " +
            (selected
              ? "rounded-r-md border-l border-indigo-200 text-indigo-800 hover:bg-indigo-100"
              : "rounded-md text-indigo-700 hover:bg-indigo-50")
          }
        >
          <FiPlus aria-hidden="true" size={12} />
          {selected ? <span aria-live="polite">{quantity}</span> : null}
        </button>
      </div>
    </div>
  );
}
CghsRateChoice.propTypes = {
  available: PropTypes.bool.isRequired,
  selected: PropTypes.bool.isRequired,
  text: PropTypes.string.isRequired,
  context: PropTypes.string.isRequired,
  wardLabel: PropTypes.string.isRequired,
  facilityLabel: PropTypes.string.isRequired,
  showWard: PropTypes.bool.isRequired,
  quantity: PropTypes.number.isRequired,
  onToggle: PropTypes.func.isRequired,
  onQuantityChange: PropTypes.func.isRequired,
};
