import { useId } from "react";
import { CalendarDays, Check, X } from "lucide-react";
import PropTypes from "prop-types";
import { HomeLink } from "../homepage/HomeControls";
import { focus } from "../navigation/ui";
import { coveredCycles, featureLabels, formatRupees, offerDraft, offerOpeningDate, trialFeatures } from "./ldceOfferDraft";

const plans = [
  ...offerDraft.plans.map(plan => ({
    ...plan,
    price: formatRupees(plan.amount),
    tone: plan.id === "complete-preparation" ? "bg-yellow-100" : "bg-us27-brand/5",
  })),
  {
    id: "trial",
    name: "Free trial",
    price: formatRupees(0),
    description: "24 hours from activation",
    features: trialFeatures,
    tone: "bg-slate-100",
  },
];

function PlanFeatureTable() {
  return (
    <div role="region" aria-label="Plan feature comparison" tabIndex={0}
      className={"overflow-x-auto rounded-lg border border-us27-line " + focus}>
      <table className="w-full min-w-[16.5rem] table-fixed text-left">
        <caption className="sr-only">Features included in each LDCE plan and the free trial</caption>
        <colgroup>
          <col className="w-[38%]" />
          <col span={3} />
        </colgroup>
        <thead className="border-b border-us27-line">
          <tr>
            <th scope="col" className="bg-slate-50 px-2.5 py-3 align-bottom text-sm font-semibold text-us27-brand sm:px-4 sm:py-4 sm:text-base">
              Features
            </th>
            {plans.map(plan => (
              <th key={plan.id} scope="col" className={"px-0.5 py-3 text-center align-top text-us27-brand sm:px-2 sm:py-4 " + plan.tone}>
                <span className="block text-lg font-bold leading-none tracking-tight tabular-nums sm:text-3xl">{plan.price}</span>
                <span className="mt-1.5 block break-words text-xs font-semibold leading-tight tracking-tight sm:text-sm sm:tracking-normal">
                  {plan.id === "complete-preparation" ? <>Complete<span className="sr-only min-[400px]:not-sr-only"> Preparation</span></> : plan.name}
                </span>
                <span className="mt-1 hidden text-sm font-normal leading-5 text-us27-muted md:block">{plan.description}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-us27-line/75">
          {Object.entries(featureLabels).map(([feature, label]) => (
            <tr key={feature}>
              <th scope="row" className="break-words px-2.5 py-3 text-sm font-medium leading-snug text-us27-ink sm:px-4 sm:text-base">{label}</th>
              {plans.map(plan => {
                const included = plan.features.includes(feature);
                return (
                  <td key={plan.id} className={"px-1 py-3 text-center " + (plan.id === "complete-preparation" ? "bg-yellow-50/70" : "")}>
                    {included
                      ? <Check aria-hidden="true" className="mx-auto size-[18px] text-emerald-800 sm:size-5" />
                      : <X aria-hidden="true" className="mx-auto size-[18px] text-slate-500 sm:size-5" />}
                    <span className="sr-only">{included ? "Included" : "Not included"}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SubscriptionPlans({ showRegistration = false, className = "", children }) {
  const headingId = useId();
  const opensLater = Date.now() < Date.parse(offerDraft.startsOn);

  return (
    <section aria-labelledby={headingId} className={"mx-auto w-full min-w-0 " + className}>
      <h2 id={headingId} className="text-xl font-bold tracking-tight text-us27-brand sm:text-3xl">
        Compare LDCE plans
      </h2>
      <p className="mt-2 text-sm leading-6 text-us27-muted sm:text-base">
        Both paid plans cover {coveredCycles} with a one-time payment.
      </p>
      {opensLater && <p className="mt-1 flex items-start gap-2 text-sm font-medium leading-6 text-us27-brand">
        <CalendarDays aria-hidden="true" className="mt-1 size-4 shrink-0" />
        New paid plans scheduled from {offerOpeningDate}.
      </p>}

      <div className="mt-4 sm:mt-5">
        <PlanFeatureTable />
        <div className="mt-3 space-y-1 text-sm leading-6 text-us27-muted">
          <p className="md:hidden">The trial lasts 24 hours from activation.</p>
          <p>Live public mocks and score summaries are free for everyone.</p>
        </div>
        {showRegistration && (
          <div className="mt-4 flex flex-wrap gap-2">
            {offerDraft.plans.map(plan => (
              <HomeLink key={plan.id} to={"/register?plan=" + plan.id}
                variant={plan.id === "complete-preparation" ? "primary" : "secondary"}>
                Create account for {plan.name}
              </HomeLink>
            ))}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

SubscriptionPlans.propTypes = {
  showRegistration: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node,
};
