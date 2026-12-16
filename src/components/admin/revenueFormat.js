import { paymentLabels } from "../subscription/ldceApi";
export const labels = { ...paymentLabels, purchase:"Subscription", upgrade:"Upgrade", adjustment:"Adjustment",
  credit:"Agreed credit", refund:"Refund", confirmed:"Confirmed", pending:"Pending", renewal:"Renewal", payment:"Payment" };
export const filters = {
  journal:["purchase","upgrade","refund","credit","adjustment"],
  review:["under_verification","resolution_due","needs_info","awaiting_proof","verified","resolved"],
  checks:["LDCE","Journal","Archive","Grant"],
  archive:["pending","confirmed"],
};
export const descriptions = {
  journal:"Subscriptions, upgrades and linked deductions recorded in the new journal.",
  review:"Match proof to a bank receipt before confirming. Earlier orders are available in the status filter.",
  checks:"Checks across all dates. Investigate discrepancies against your bank records before acting.",
  archive:"Read only. These figures are kept separate from the new journal.",
};
export const money = value => Number.isSafeInteger(value)
  ? new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR", minimumFractionDigits:value % 100 ? 2 : 0}).format(value / 100) : "Unknown";
export function parseAmount(value) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction=""] = value.split(".");
  return Number(whole)*100 + Number(fraction.padEnd(2,"0"));
}
export function exportCsv(csv, section) {
  if (typeof csv !== "string" || !csv.startsWith('"source","record_id"')) throw new Error("Report could not be verified.");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF",csv], { type:"text/csv;charset=utf-8" }));
  link.download = "undersigned-" + section + ".csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}
