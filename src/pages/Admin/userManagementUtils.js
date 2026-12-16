export const PROFILE_FIELDS = ["name", "email", "mobile", "batch"];
const SUMMARY_FIELDS = [
  "name",
  "email",
  "mobile",
  "batch",
  "paymentMadeDate",
  "userType",
  "createdAt",
  "trialStartedAt",
  "trialExpiresAt",
  "googleTrialDecision",
  "legacyLdceCoverage",
  "ldceTier",
  "hasLdceOrders",
  "hasLdceGrants",
];
export function accountSummary(data, expectedId) {
  if (
    !data ||
    typeof data._id !== "string" ||
    (expectedId && data._id !== expectedId) ||
    (data.paymentMade !== undefined && typeof data.paymentMade !== "boolean")
  ) {
    throw new Error("Account response could not be confirmed.");
  }
  const result = { _id: data._id, paymentMade: data.paymentMade ?? false };
  for (const field of SUMMARY_FIELDS)
    if (Object.prototype.hasOwnProperty.call(data, field))
      result[field] = data[field];
  return result;
}
export function profileValues(user) {
  return Object.fromEntries(
    PROFILE_FIELDS.map((key) => [key, String(user?.[key] ?? "")]),
  );
}
export function changedProfile(values, original) {
  const changes = {};
  for (const key of PROFILE_FIELDS) {
    const normalize = (value) =>
      key === "email" ? value.trim().toLowerCase() : value.trim();
    const value = normalize(String(values[key] ?? ""));
    if (value !== normalize(String(original?.[key] ?? "")))
      changes[key] = value;
  }
  return changes;
}
export function passwordIsValid(value) {
  return (
    value.length >= 6 &&
    new TextEncoder().encode(value).length <= 72 &&
    !/\p{Cc}/u.test(value)
  );
}
