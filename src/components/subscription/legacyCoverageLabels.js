export const legacyCoverageOptions = [
  {
    code: "unconfirmed",
    label: "Coverage to confirm",
    detail: "We’re checking which exam cycles your original subscription covers.",
  },
  {
    code: "legacy_25_26",
    label: "LDCE 2025 and LDCE 2026",
    detail: "Your recorded subscription covers LDCE 2025 and LDCE 2026.",
  },
  {
    code: "legacy_26_only",
    label: "LDCE 2026",
    detail: "LDCE 2026 is the last cycle covered under your reviewed terms.",
  },
  {
    code: "legacy_26_27_pending",
    label: "LDCE 2026 · 2027 extension to verify",
    detail: "Your original terms include a conditional LDCE 2027 extension. Eligibility is awaiting result verification.",
  },
  {
    code: "legacy_26_27_confirmed",
    label: "Eligible through LDCE 2027",
    detail: "Your LDCE 2027 extension is confirmed under your original subscription terms.",
  },
];

export function legacyCoverageLabel(code) {
  return legacyCoverageOptions.find((option) => option.code === code) || legacyCoverageOptions[0];
}
