const neutral = { dot: "bg-slate-400", ring: "ring-slate-200" };
const statuses = {
  admin: { label: "Admin", dot: "bg-purple-600", ring: "ring-purple-200" },
  paid: {
    label: "Paid access",
    dot: "bg-emerald-500",
    ring: "ring-emerald-200",
  },
  trial: { label: "Trial access", dot: "bg-amber-500", ring: "ring-amber-200" },
  free: { label: "Free access", ...neutral },
};
export function accessStatusMeta(status = "free") {
  return (
    statuses[String(status).toLowerCase()] || {
      label: "Access unavailable",
      ...neutral,
    }
  );
}
