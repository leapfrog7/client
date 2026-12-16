import axios from "axios";
import { API_BASE_URL } from "../../util/serverConfig";
import {
  currentToken,
  notifySessionChanged,
  readSession,
} from "../../auth/session";
export async function editAccount(kind, payload, expectedToken) {
  if (!["name", "password"].includes(kind))
    throw new Error("Choose a supported account change.");
  if (!readSession(expectedToken) || currentToken() !== expectedToken)
    throw new Error("Your sign-in changed. Reload Settings before editing.");
  try {
    return (
      await axios.patch(API_BASE_URL + "/auth/account/" + kind, payload, {
        headers: { Authorization: "Bearer " + expectedToken },
        timeout: 15000,
      })
    ).data;
  } catch (error) {
    throw Object.assign(
      new Error(
        error.response?.status === 404
          ? "Account editing is not available on this server yet. Your details have not changed. Contact support if needed."
          : error.response?.data?.message ||
              "The change could not be confirmed. If you changed your password, sign in with the new password before retrying.",
      ),
      {
        code:
          error.response?.data?.code ||
          (!error.response ? "ACCOUNT_CHANGE_UNCONFIRMED" : ""),
      },
    );
  }
}
export function acceptAccountSession(response, expectedToken) {
  if (typeof response?.token !== "string" || !response.token) return "sign-in";
  if (currentToken() !== expectedToken) return "session-changed";
  const previous = readSession(expectedToken),
    next = readSession(response.token);
  if (!previous || !next || next.userId !== previous.userId) return "sign-in";
  try {
    localStorage.setItem("jwtToken", response.token);
  } catch {
    return "storage";
  }
  // Never clear unrelated drafts, reading records, trial data or the public mock session.
  notifySessionChanged();
  return "updated";
}
