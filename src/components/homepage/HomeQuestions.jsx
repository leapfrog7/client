import { trialGuidance } from "../../auth/trialGuidance";
import { ChevronDown, UserPlus } from "lucide-react";
import { coveredCycles, formatRupees, upgradeAmount } from "../subscription/ldceOfferDraft";
import { HomeLink } from "./HomeControls";
import { focus } from "./ui";

const questions = [
  ["How long does a paid plan last?",
    "Both plans cover " + coveredCycles + ". Access starts after payment verification and lasts up to 30 months. It may end earlier after the final paper of the second cycle. Check Settings for your expiry date."],
  ["When does my free trial start?",
    trialGuidance + " You can try topic quizzes, previous-year questions and Current Affairs."],
  ["Can I upgrade from PYQs + Mocks?",
    "Yes. Submit valid payment proof for the " + formatRupees(upgradeAmount) + " upgrade before your plan expires. Complete Preparation keeps your original expiry date."],
  ["Can I take a mock test for free?",
    "You can take each live public mock once and see your score. For the new cycles, both paid plans include past mock practice, question review and result PDFs."],
];

export default function HomeQuestions() {
  return (
    <section aria-labelledby="home-questions" className="mt-8 sm:mt-14">
      <h2 id="home-questions" className="text-xl font-bold tracking-tight text-us27-brand sm:text-3xl">
        Common questions
      </h2>
      <div className="mt-3 divide-y divide-us27-line">
        {questions.map(([question, answer]) => (
          <details key={question} className="group">
            <summary className={"flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold text-us27-brand [&::-webkit-details-marker]:hidden " + focus}>
              {question}
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180 motion-safe:transition-transform" />
            </summary>
            <p className="max-w-3xl pb-4 text-sm leading-6 text-us27-muted sm:text-base">{answer}</p>
          </details>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-yellow-50 p-5 sm:p-7">
        <h3 className="text-lg font-semibold text-us27-brand sm:text-xl">Ready to prepare for LDCE 2027?</h3>
        <HomeLink to="/register" variant="primary"><UserPlus aria-hidden="true" className="size-4" />Create an account</HomeLink>
      </div>
    </section>
  );
}
