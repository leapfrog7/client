import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { coveredCycles, formatRupees, offerDraft, upgradeAmount } from "./subscription/ldceOfferDraft";

const [practice, complete] = offerDraft.plans;
const sections = [
  ["Your account", "Use one personal account with accurate contact details. Keep your password and verification codes private. Contact us promptly about unexpected activity. We can help correct details or restore access after checking ownership."],
  ["Trials and registration", "Creating an account or selecting a plan does not activate paid access. You may request one 24-hour trial on WhatsApp. It starts on Admin approval and includes online PYQs, topic quizzes and Current Affairs. Previous trial users and expired subscribers cannot restart a trial."],
  ["Study plans", practice.name + " (" + formatRupees(practice.amount) + ") includes full and topic-wise previous-year questions, result PDFs, past mock practice and available mock reviews and PDFs. " + complete.name + " (" + formatRupees(complete.amount) + ") also includes Paper I and Paper II topic quizzes and Current Affairs. Prices are one-time payments. We do not renew plans automatically."],
  ["Validity and earlier purchases", "The current plans cover " + coveredCycles + ". Access begins after verification and lasts up to 30 calendar months. Check Settings for covered cycles, announced final paper dates and expiry. We will explain changes if an exam is rescheduled, cancelled or combined.",
    "For existing LDCE 2026 users, the original purchase terms still apply. Access for the 2025 and 2026 pair has ended. Activations from 1 December 2025 through 13 December 2026 include LDCE 2027. If your original terms or dates differ, contact us for a review."],
  ["Payments and upgrades", "Check your account and chosen plan before paying. Use only the payment instructions provided by UnderSigned. Keep your receipt. We review valid payment proof by the end of the next working day. If a payment is missing, send the transaction reference without passwords, PINs or bank credentials.",
    "You can upgrade an eligible " + practice.name + " plan for " + formatRupees(upgradeAmount) + " for the same cycles. Submit valid proof before expiry. The original end date stays in place. If proof arrived on time but we cannot activate the upgrade, we will arrange a refund or a credit you agree to."],
  ["Cancellations and refunds", "Contact support with the order reference, date and reason for a cancellation or refund request. We review duplicate payments, failed activations, service problems and exceptional circumstances individually. We will explain the outcome and the timing of any approved refund. These terms preserve your rights under applicable law."],
  ["Mock tests and results", "Anyone may take a scheduled public mock once and see their score. Detailed question review and downloads require eligible paid access. Practising a closed paper does not change the leaderboard. Save your practice result before leaving when the attempt is not stored. After expiry, available scores and summaries remain subject to account and attempt ownership checks."],
  ["Fair use", "Use study materials and downloaded results for your own preparation. Do not share accounts, copy and resell our course, extract content in bulk or interfere with tests. We may restrict access to investigate abuse or protect other learners. Contact support if you believe a restriction is mistaken."],
  ["Our responsibilities", "UnderSigned is an independent study service. We aim to keep purchased features available, protect account records, correct reported mistakes and communicate material interruptions. We cannot promise an exam result or uninterrupted availability. Check official UPSC notices and government publications before relying on dates, answer keys, rules or calculator results."],
  ["Changes and support", "We will publish changes here and inform affected members of material changes. Later pricing changes do not replace the terms of an earlier purchase. For account help, a complaint or a correction, contact us using your registered details."],
];
const link = "inline-flex min-h-11 items-center rounded-lg bg-indigo-50 px-3 py-2 font-semibold text-us27-brand hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-600";

export default function TermsAndConditions({ registration=false, full=false }) {
  return <div className="min-w-0 space-y-5 text-sm leading-6 text-slate-700 [overflow-wrap:anywhere] sm:text-base sm:leading-7">
    {(registration ? sections.slice(0,2) : sections).map(([heading,...paragraphs])=>
      <section key={heading} className="space-y-1.5">
        <h2 className="text-base font-semibold text-us27-brand sm:text-lg">{heading}</h2>
        {paragraphs.map(p=><p key={p}>{p}</p>)}
      </section>)}
    {!registration && <a className="inline-flex min-h-11 items-center font-semibold text-us27-brand" href="mailto:leapfrog.testseries@gmail.com">leapfrog.testseries@gmail.com</a>}
    <div className="flex flex-wrap gap-2 text-sm">
      {!full && <Link to="/terms" target="_blank" rel="noopener noreferrer" className={link}>Full terms in a new tab</Link>}
      <Link to="/PrivacyPolicy" target={full ? undefined : "_blank"} rel="noopener noreferrer" className={link}>Privacy Policy</Link>
      <Link to="/subscribe" target={full ? undefined : "_blank"} rel="noopener noreferrer" className={link}>View plan terms{!full && " in a new tab"}</Link>
    </div>
  </div>;
}
TermsAndConditions.propTypes = { registration:PropTypes.bool, full:PropTypes.bool };
