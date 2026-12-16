import axios from "axios";
import { API_BASE_URL } from "../../util/serverConfig";
import { currentToken, readSession } from "../../auth/session";

export async function ldceRequest(method, path, data, signal) {
  const token = currentToken();
  if (!readSession(token)) throw new Error("Sign in to see your subscription.");
  try {
    const response = await axios({
      method, url: API_BASE_URL + path, data, signal, timeout: 15000,
      headers: { Authorization: "Bearer " + token },
    });
    if (token !== currentToken()) throw new Error("Your sign-in changed. Reload and try again.");
    return response.data;
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(error.response?.data?.message || error.response?.data?.msg ||
      "The request could not be confirmed. Reload your details before trying again.");
  }
}

export const paymentLabels = {
  awaiting_proof: "Waiting for payment proof",
  under_verification: "Payment under verification",
  needs_info: "More payment information needed",
  verified: "Payment verified",
  resolution_due: "Refund or agreed credit pending",
  resolved: "Payment resolved",
  cancelled: "Order cancelled",
};

export function cycleNames(cycles) {
  return cycles?.map(year => "LDCE " + year).join(" and ") || "";
}

export function expiryText(endsAt) {
  if (!endsAt) return "Final paper date awaited";
  const time = new Date(endsAt).getTime();
  const displayed = (time + 19800000) % 86400000 === 0 ? time - 1 : time;
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" })
    .format(new Date(displayed)) + " IST";
}
