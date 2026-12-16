import { trialSummary } from "../../auth/trialGuidance";
import { Check, GraduationCap, ArrowUpRight } from "lucide-react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { coveredCycles, formatRupees, offerDraft, offerOpeningDate } from "../subscription/ldceOfferDraft";
import { focus } from "../navigation/ui";

const free = { id: "free", name: "Trial account", amount: 0,
  description: trialSummary };
const options = [free, ...offerDraft.plans];

export default function PlanChoice({ selected, onSelect, compact = false, disabled }) {
  const choice = selected || free;
  const opening = Date.now() < Date.parse(offerDraft.startsOn);
  const details = selected
    ? coveredCycles + " · Access after payment verification." + (opening ? " From " + offerOpeningDate + "." : "")
    : free.description;
  const compare = <Link to="/subscribe" target="_blank" rel="noopener noreferrer"
    className={"inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-semibold " + focus}>
    Compare plans <ArrowUpRight aria-hidden="true" className="size-4" /><span className="sr-only"> in a new tab</span>
  </Link>;

  if (compact) return (
    <fieldset disabled={disabled} className="mb-4 min-w-0 lg:hidden">
      <legend className="sr-only">Study plan</legend>
      <div className="flex items-center justify-between gap-x-2 text-sm text-us27-brand">
        <span aria-hidden="true" className="font-semibold">Study plan</span>{compare}
      </div>
      <div className="grid grid-cols-[0.85fr_1.15fr_1fr] gap-1.5 min-[360px]:grid-cols-3 sm:gap-3">
        {options.map(plan => {
          const active = plan.id === choice.id;
          const label = plan === free ? "Trial" : plan.id === "complete-preparation" ? "Complete" : plan.name;
          return <label key={plan.id} className={"grid cursor-pointer grid-rows-[auto_1fr] justify-items-center gap-0.5 rounded-xl px-1 py-2 text-center focus-within:ring-2 focus-within:ring-us27-brand focus-within:ring-offset-2 " +
            (active ? "bg-us27-brand text-white" : "bg-slate-50 text-us27-brand ring-1 ring-inset ring-us27-line")}>
            <input type="radio" name="mobile-plan" value={plan.id} aria-label={plan.name + " " + formatRupees(plan.amount)}
              className="sr-only" checked={active} onChange={() => onSelect(plan.id)} />
            <span className="flex items-center justify-center gap-1 text-base font-bold leading-5">
              {active && <Check aria-hidden="true" className="size-4 text-us27-accent" />}
              {formatRupees(plan.amount)}
            </span>
            <span className="text-xs font-semibold leading-4 sm:text-sm">{label}</span>
          </label>;
        })}
      </div>
      <p aria-live="polite" className="mt-2 text-sm leading-5 text-us27-muted">{details}</p>
    </fieldset>
  );
  return (
    <aside className="hidden min-w-0 flex-col justify-center self-stretch rounded-l-3xl bg-gradient-to-br from-us27-brand via-us27-brand to-indigo-900 p-9 text-white lg:flex xl:p-11">
      <div className="flex items-center gap-2 text-sm font-semibold text-us27-accent">
        <GraduationCap aria-hidden="true" className="size-6" /> Section Officers LDCE
      </div>
      <fieldset disabled={disabled} className="mt-4 min-w-0">
        <legend className="mb-5 text-3xl font-bold tracking-tight">Choose your study plan</legend>
        <div className="space-y-3">
          {options.map(plan => {
            const active = plan.id === choice.id;
            return <label key={plan.id} className={"flex cursor-pointer items-start gap-3 rounded-2xl p-4 focus-within:ring-2 focus-within:ring-yellow-300 focus-within:ring-offset-2 focus-within:ring-offset-us27-brand " +
              (active ? "bg-white text-us27-brand" : "bg-white/10 text-white hover:bg-white/15")}>
              <input type="radio" name="plan" value={plan.id} className="sr-only" checked={active} onChange={() => onSelect(plan.id)} />
              <span aria-hidden="true" className={"mt-0.5 grid size-5 shrink-0 place-items-center rounded-full " + (active ? "bg-us27-accent" : "border border-white/70")}>
                {active && <Check className="size-4" />}
              </span>
              <span className="min-w-0 grow">
                <span className="flex flex-wrap items-baseline justify-between gap-x-2 font-semibold">
                  {plan.name} <span className="text-lg font-bold">{formatRupees(plan.amount)}</span>
                </span>
                <span className={"mt-1 block text-sm leading-5 " + (active ? "text-us27-muted" : "text-indigo-100")}>{plan.description}</span>
              </span>
            </label>;
          })}
        </div>
      </fieldset>
      <div className="mt-4 text-sm leading-6 text-indigo-100">
        {selected ? details : "You can choose a paid plan later from your account."}
      </div>
      <div className="mt-1 text-us27-accent">{compare}</div>
    </aside>
  );
}
PlanChoice.propTypes = { selected: PropTypes.object, onSelect: PropTypes.func.isRequired, compact: PropTypes.bool, disabled: PropTypes.bool };
