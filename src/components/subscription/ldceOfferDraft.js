// Proposed offer for the local subscription preview.
export const offerDraft = {
  version: "so-ldce-2027-2028-v2",
  startsOn: "2026-12-14T00:00:00+05:30",
  cycles: ["LDCE 2027", "LDCE 2028"],
  cadre: "Section Officers",
  plans: [
    {
      id: "pyq-mocks",
      name: "PYQs + Mocks",
      amount: 499,
      description: "Practise past papers and review mock tests.",
      features: ["pyqs", "pyq-exports", "mock-review"],
    },
    {
      id: "complete-preparation",
      name: "Complete Preparation",
      amount: 999,
      description: "Prepare across the syllabus with quizzes and Current Affairs.",
      features: ["pyqs", "pyq-exports", "mock-review", "topic-quizzes", "current-affairs"],
    },
  ],
};

export const trialFeatures = ["pyqs", "topic-quizzes", "current-affairs"];

export const featureLabels = {
  pyqs: "Full and topic-wise PYQs",
  "topic-quizzes": "Paper I and II topic quizzes",
  "current-affairs": "Current Affairs",
  "pyq-exports": "PYQ result PDFs",
  "mock-review": "Past mock practice, review and PDFs",
};

export const coveredCycles = offerDraft.cycles.join(" and ");
export const offerOpeningDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "Asia/Kolkata",
}).format(new Date(offerDraft.startsOn));

export const upgradeAmount = offerDraft.plans[1].amount - offerDraft.plans[0].amount;

export function formatRupees(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
