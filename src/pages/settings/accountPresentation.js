export function profileForSettings(access = {}, session = {}) {
  const text = (value) =>
    typeof value === "string" && value.trim() ? value.trim() : null;
  return {
    name: text(access.profile?.name) || text(session?.name),
    email: text(access.profile?.email) || text(session?.email),
    mobile: text(access.profile?.mobile) || text(session?.mobile),
  };
}
export function accessForSettings(access = {}) {
  if (["resolving", "guest"].includes(access.tier) || !access.tier)
    return {
      label: "Checking access",
      description: "Your account access is being checked.",
      tone: "neutral",
      loading: true,
    };
  if (access.tier === "unknown")
    return {
      label: "Access temporarily unavailable",
      description:
        "We could not check your access. Your account has not been changed.",
      tone: "neutral",
      retry: true,
    };
  if (
    String(access.userType).toLowerCase() === "admin" ||
    access.tier === "admin"
  )
    return {
      label: "Admin access",
      description: "You have administrator access.",
      tone: "indigo",
    };
  switch (access.tier) {
    case "paid":
      return {
        label: "Paid access",
        description: "Your paid study access is active.",
        tone: "green",
      };
    case "paid_expired":
      return {
        label: "Paid access ended",
        description: "You can still see your saved scores and account details.",
        tone: "neutral",
      };
    case "trial_active":
      return {
        label: "Trial access",
        description: "Your 24-hour trial is active.",
        tone: "amber",
        trial: true,
      };
    case "trial_expired":
      return {
        label: "Trial ended",
        description:
          "Your trial has ended. Subscribe to continue using paid study features.",
        tone: "neutral",
        trial: true,
      };
    case "trial_not_started":
      return {
        label: "Trial not started",
        description: "Your 24-hour trial has not started.",
        tone: "neutral",
      };
    default:
      return {
        label: "Access temporarily unavailable",
        description: "Your access status could not be confirmed.",
        tone: "neutral",
        retry: true,
      };
  }
}
export function settingsDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return (
    new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(date) + " IST"
  );
}
