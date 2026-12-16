export function canUseMockReview(access) {
  if (String(access?.userType).toLowerCase() === "admin") return true;
  return access?.tier === "paid" && (!Array.isArray(access.features) || access.features.includes("mock-review"));
}
