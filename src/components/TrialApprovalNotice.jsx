import { useState } from "react";
import { ldceRequest } from "./subscription/ldceApi";
import PropTypes from "prop-types";
import { FaWhatsapp } from "react-icons/fa";
import { readSession } from "../auth/session";
import { trialRequestUrl } from "../util/trialSupport";

export default function TrialApprovalNotice({ mobile = "", compact = false, requestStatus }) {
  const registeredMobile = mobile || readSession()?.mobile || "";
  const [state, setState] = useState("");
  async function request() {
    setState("sending");
    try {
      const result = await ldceRequest("post", "/auth/account/trial-request", {});
      setState(result?.requested ? "sent" : "error");
    } catch { setState("error"); }
  }
  const canRequest = requestStatus === "available" && !mobile && readSession()?.userType === "ordinary";
  const pending = requestStatus === "requested" || state === "sent";
  return (
    <section aria-label="Trial approval" className="min-w-0 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950">
      {!compact && <h2 className="text-lg font-semibold">Trial access requires approval</h2>}
      <p className={compact ? "text-sm leading-6" : "mt-2 text-sm leading-6"}>
        {pending ? "Your request is awaiting review. Contact support on WhatsApp if you need help."
          : canRequest ? "Request a review here or contact UnderSigned on WhatsApp."
            : "Contact UnderSigned on WhatsApp with your registered mobile number."}
      </p>
      <p className="mt-2 text-sm leading-6">
        If approved, your 24-hour trial starts when the Admin enables it.
      </p>
      {canRequest && <button type="button" onClick={request} disabled={state === "sending" || state === "sent"}
        className="mr-2 mt-3 min-h-11 rounded-md bg-white px-4 text-sm font-semibold text-us27-brand disabled:opacity-70">
        {state === "sent" ? "Request received" : state === "sending" ? "Sending…" : "Request approval"}
      </button>}
      {state === "error" && <p role="alert" className="mt-2 text-sm">Request unconfirmed. Please contact support on WhatsApp.</p>}
      <a href={trialRequestUrl(registeredMobile)} target="_blank" rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-md bg-[#16075a] px-4 py-2 text-center text-sm font-semibold text-white hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900">
        <FaWhatsapp aria-hidden="true" className="shrink-0" />
        {pending ? "Contact support on WhatsApp" : "Request trial on WhatsApp"}
      </a>
    </section>
  );
}
TrialApprovalNotice.propTypes = { mobile: PropTypes.string, compact: PropTypes.bool, requestStatus: PropTypes.string };

