import { safeReturnUrl, notifySessionChanged, readSession } from "./session";
import { offerDraft } from "../components/subscription/ldceOfferDraft";
import { focus } from "../components/navigation/ui";

export const accountLink = "inline-flex min-h-11 items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold text-us27-brand hover:bg-us27-brand/5 " + focus;

export function accountDestination(location) {
  const query = new URLSearchParams(location.search);
  const destination = safeReturnUrl(query.get("returnUrl") || location.state?.from);
  return /^\/(register|reset-password)(\/|\?|#|$)/i.test(destination) ? "/" : destination;
}

export function withDestination(path, destination) {
  return destination === "/" ? path : path + "?returnUrl=" + encodeURIComponent(destination);
}

function checkoutPath(plan) {
  return "/subscribe?plan=" + plan.id + "#plan-checkout";
}

export function planForDestination(destination) {
  const url = new URL(destination, window.location.origin);
  return url.pathname === "/subscribe" ? offerDraft.plans.find(plan => plan.id === url.searchParams.get("plan")) : undefined;
}

export function registrationChoice(location) {
  const destination = accountDestination(location);
  const inherited = planForDestination(destination);
  const id = new URLSearchParams(location.search).get("plan") ?? inherited?.id;
  const plan = offerDraft.plans.find(item => item.id === id);
  const next = plan ? checkoutPath(plan) : inherited ? "/" : destination;
  return { plan, destination: next, login: withDestination("/login", next) };
}

// Carry only the validated destination. No credentials or form data in URLs.
export function guestAccountLinks(location) {
  if (location.pathname === "/register") {
    return { login: registrationChoice(location).login, register: location.pathname + location.search };
  }
  const destination = ["/login", "/reset-password"].includes(location.pathname)
    ? accountDestination(location) : "/";
  return { login: withDestination("/login", destination), register: withDestination("/register", destination) };
}

export function requestMessage(error, fallback) {
  if (error.response?.status === 429) return "Too many requests. Please wait a few minutes and try again.";
  const message = error.response?.data?.msg || error.response?.data?.message;
  return typeof message === "string" && message ? message : fallback;
}

export function acceptAccountSession(data, mobile) {
  const session = data.token && readSession(data.token);
  if (!session) throw new Error("Missing session");
  localStorage.setItem("registeredUser", JSON.stringify({
    name: data.name || session.name || "", mobile: mobile || data.mobile || session.mobile || "",
  }));
  localStorage.setItem("jwtToken", data.token);
  notifySessionChanged();
}
