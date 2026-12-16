import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { FiTrash2, FiChevronUp, FiClipboard } from "react-icons/fi";
import CghsDialog from "../../components/Tools/cghs/CghsDialog";
import CghsQuantityControl from "../../components/Tools/cghs/CghsQuantityControl";
import {
  isNumericRate,
  money,
  WARDS,
  TIERS,
  FACILITIES,
  labelFor,
  quantityOf,
  estimateQuantity,
  estimateTotal,
  estimateLabel,
} from "../../components/Tools/cghs/cghsUtils";
export default function CghsCostEstimate({
  items,
  open,
  onOpen,
  onClose,
  onRemove,
  onClear,
  onQuantityChange,
}) {
  const [confirmClear, setConfirmClear] = useState(false),
    emptyButton = useRef(null);
  useEffect(() => {
    if (!open || !items.length) setConfirmClear(false);
    if (open && !items.length)
      emptyButton.current?.focus({ preventScroll: true });
  }, [open, items.length]);
  const total = estimateTotal(items),
    count = estimateQuantity(items),
    nonNumeric = items.reduce(
      (sum, item) => sum + (!isNumericRate(item.amount) ? quantityOf(item) : 0),
      0,
    );
  const shareText = [
    "CGHS Cost Estimate",
    "",
    ...items.flatMap((item, index) => {
      const quantity = quantityOf(item),
        numeric = isNumericRate(item.amount);
      return [
        index + 1 + ". " + item.name,
        "CGHS Code: " + item.cghsCode,
        [
          labelFor(TIERS, item.tier),
          labelFor(FACILITIES, item.facility),
          labelFor(WARDS, item.ward),
        ].join(" · "),
        "Quantity: " + quantity,
        "Unit rate: " +
          (numeric
            ? money(item.amount)
            : item.raw || "Not numerically specified"),
        "Line total: " +
          (numeric
            ? money(Number(item.amount) * quantity)
            : "Excluded — no numeric rate"),
        "",
      ];
    }),
    "Estimated total: " + money(total),
    nonNumeric
      ? nonNumeric +
        " item(s) have no numeric rate and are excluded from the total."
      : "",
    "Checked using CGHS Rates on UnderSigned.",
    "Rates are indicative and subject to applicable CGHS rules and conditions.",
  ].join("\n");
  return (
    <>
      {items.length ? (
        <div className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 lg:left-auto lg:right-6 lg:max-w-sm lg:translate-x-0">
          <button
            type="button"
            onClick={onOpen}
            aria-label={
              "View cost estimate, " +
              count +
              " " +
              (count === 1 ? "item" : "items") +
              ", " +
              money(total)
            }
            className="flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-950 px-3 py-2 text-left text-white shadow-xl shadow-slate-950/20"
          >
            <span className="flex min-w-0 items-center gap-2">
              <FiClipboard
                size={27}
                aria-hidden="true"
                className="shrink-0 rounded-lg bg-indigo-600 p-1 text-white"
              />
              <span className="min-w-0">
                <span className="block text-[10px] leading-4 text-slate-300">
                  {count} {count === 1 ? "item" : "items"} · {items.length}{" "}
                  {items.length === 1 ? "rate" : "rates"}
                </span>
                <span className="block break-words text-sm font-bold leading-4 tabular-nums">
                  {money(total)}
                </span>
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-2 text-xs font-semibold">
              View estimate
              <FiChevronUp aria-hidden="true" />
            </span>
          </button>
        </div>
      ) : null}
      <CghsDialog
        open={open}
        title="CGHS Cost Estimate"
        description={
          count +
          " " +
          (count === 1 ? "item" : "items") +
          " · " +
          items.length +
          " selected " +
          (items.length === 1 ? "rate" : "rates")
        }
        onClose={onClose}
        footer={
          items.length ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500">Estimated total</p>
                  <p
                    role="status"
                    aria-live="polite"
                    className="break-words text-lg font-bold tabular-nums text-slate-950"
                  >
                    {money(total)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="min-h-11 rounded-lg px-3 text-sm font-semibold text-red-700"
                >
                  Clear all
                </button>
              </div>
              {nonNumeric ? (
                <p className="text-xs leading-5 text-amber-800">
                  {nonNumeric} {nonNumeric === 1 ? "item has" : "items have"} no
                  numeric rate and {nonNumeric === 1 ? "is" : "are"} excluded
                  from the total.
                </p>
              ) : null}
              {confirmClear ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-2">
                  <p className="text-sm font-semibold text-red-900">
                    Remove all {count} selected items?
                  </p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold"
                    >
                      Keep items
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClear();
                        setConfirmClear(false);
                      }}
                      className="min-h-11 rounded-lg bg-red-700 px-3 text-sm font-semibold text-white"
                    >
                      Clear estimate
                    </button>
                  </div>
                </div>
              ) : (
                <a
                  href={"https://wa.me/?text=" + encodeURIComponent(shareText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center justify-center rounded-lg bg-green-700 px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Share estimate on WhatsApp
                </a>
              )}
              <p className="text-xs leading-5 text-slate-500">
                Indicative estimate only. Actual admissible or billed amounts
                depend on applicable rules and package conditions.
              </p>
            </div>
          ) : (
            <button
              ref={emptyButton}
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white"
            >
              Continue browsing
            </button>
          )
        }
      >
        {items.length ? (
          <ul className="space-y-3">
            {items.map((item) => {
              const quantity = quantityOf(item),
                numeric = isNumericRate(item.amount),
                label = estimateLabel(item);
              return (
                <li
                  key={item.id}
                  className="min-w-0 rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-semibold leading-[18px] text-slate-950">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">
                        {item.cghsCode} · {labelFor(TIERS, item.tier)}
                      </p>
                      <p className="text-xs leading-5 text-slate-500">
                        {labelFor(FACILITIES, item.facility)} ·{" "}
                        {labelFor(WARDS, item.ward)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={"Remove " + label}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <FiTrash2 aria-hidden="true" size={18} />
                    </button>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    Unit rate:{" "}
                    <span className="font-medium">
                      {numeric
                        ? money(item.amount)
                        : item.raw || "Not numerically specified"}
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <CghsQuantityControl
                      quantity={quantity}
                      onChange={(value) => onQuantityChange(item.id, value)}
                      label={label}
                    />
                    <div className="min-w-0 text-right">
                      <p className="text-[11px] leading-4 text-slate-500">
                        Line total
                      </p>
                      <p className="break-words text-sm font-semibold tabular-nums text-slate-950">
                        {numeric
                          ? money(Number(item.amount) * quantity)
                          : "Not included"}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="py-4 text-center">
            <FiClipboard
              className="mx-auto mb-2 text-slate-300"
              size={28}
              aria-hidden="true"
            />
            <h3 className="font-semibold text-slate-950">
              Your estimate is empty
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
              Tap + beside a rate to add it. Adjust quantities here or beside
              the procedure.
            </p>
          </div>
        )}
      </CghsDialog>
    </>
  );
}
CghsCostEstimate.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      cghsCode: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      tier: PropTypes.string.isRequired,
      facility: PropTypes.string.isRequired,
      ward: PropTypes.string.isRequired,
      amount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      raw: PropTypes.string,
      quantity: PropTypes.number,
    }),
  ).isRequired,
  open: PropTypes.bool.isRequired,
  onOpen: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  onQuantityChange: PropTypes.func.isRequired,
};
