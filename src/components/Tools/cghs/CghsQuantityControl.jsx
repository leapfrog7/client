import { useEffect, useId, useState } from "react";
import PropTypes from "prop-types";
import { FiMinus, FiPlus } from "react-icons/fi";
import { MAX_ESTIMATE_QUANTITY } from "./cghsUtils";
export default function CghsQuantityControl({ quantity, onChange, label }) {
  const [draft, setDraft] = useState(String(quantity)),
    [invalid, setInvalid] = useState(false),
    errorId = useId();
  useEffect(() => {
    setDraft(String(quantity));
    setInvalid(false);
  }, [quantity]);
  function commit(value) {
    const parsed = Number(value),
      valid =
        String(value).trim() !== "" &&
        Number.isInteger(parsed) &&
        parsed >= 1 &&
        parsed <= MAX_ESTIMATE_QUANTITY;
    if (valid) {
      onChange(parsed);
      setDraft(String(parsed));
      setInvalid(false);
    } else {
      setDraft(String(quantity));
      setInvalid(true);
    }
  }
  return (
    <div className="min-w-0">
      <div
        role="group"
        aria-label={"Quantity controls for " + label}
        className="inline-grid grid-cols-[44px_44px_44px] overflow-hidden rounded-lg border border-slate-300 bg-white"
      >
        <button
          type="button"
          disabled={quantity <= 1}
          aria-label={"Decrease quantity for " + label}
          onClick={() => {
            setInvalid(false);
            onChange(quantity - 1);
          }}
          className="flex h-11 w-11 items-center justify-center text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
        >
          <FiMinus aria-hidden="true" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_ESTIMATE_QUANTITY}
          step={1}
          value={draft}
          aria-label={"Quantity for " + label}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          onFocus={(event) => event.target.select()}
          onChange={(event) => {
            const value = event.target.value;
            setDraft(value);
            setInvalid(false);
            const parsed = Number(value);
            if (
              value.trim() !== "" &&
              Number.isInteger(parsed) &&
              parsed >= 1 &&
              parsed <= MAX_ESTIMATE_QUANTITY
            )
              onChange(parsed);
          }}
          onBlur={() => commit(draft)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
            if (event.key === "Escape") {
              event.preventDefault();
              setDraft(String(quantity));
              setInvalid(false);
              event.stopPropagation();
            }
          }}
          className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none h-11 w-11 min-w-0 rounded-none border-x border-slate-200 bg-white p-0 text-center text-base font-semibold tabular-nums text-slate-950"
        />
        <button
          type="button"
          disabled={quantity >= MAX_ESTIMATE_QUANTITY}
          aria-label={"Increase quantity for " + label}
          onClick={() => {
            setInvalid(false);
            onChange(quantity + 1);
          }}
          className="flex h-11 w-11 items-center justify-center text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
        >
          <FiPlus aria-hidden="true" />
        </button>
      </div>
      {invalid ? (
        <p id={errorId} role="status" className="mt-1 text-xs text-amber-800">
          Enter a whole number from 1 to {MAX_ESTIMATE_QUANTITY}.
        </p>
      ) : null}
    </div>
  );
}
CghsQuantityControl.propTypes = {
  quantity: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string.isRequired,
};
