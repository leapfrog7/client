import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { Clock3, LockKeyhole, Smartphone, UserRound } from "lucide-react";
import { API_BASE_URL } from "../../util/serverConfig";
import { validateRegistration } from "../../util/registrationValidation";
import { acceptAccountSession, accountLink, requestMessage, withDestination } from "../../auth/accountFlow";
import { googleClientId, renderGoogleButton } from "../../auth/googleButton";
import Modal from "../common/Modal";
import TermsAndConditions from "../TermsAndConditions";
import { AccountField, FormError, SubmitAction } from "./AccountUI";

const fallback = "Google sign-in is unavailable. You can still sign in with your mobile number.";
const endpoint = API_BASE_URL + "/auth/google/";

function ConfirmAccount({ proof, submit, busy, destination }) {
  const [error, setError] = useState("");
  const linking = proof.kind === "link";
  function confirm(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const details = { ticket: proof.ticket, kind: proof.kind, mobile: values.get("google-mobile").trim(),
      password: values.get("google-password"), agree: values.has("consent") };
    if (!linking) {
      details.name = values.get("google-name");
      const { errors } = validateRegistration({ ...details, email: proof.email });
      const invalid = Object.keys(errors)[0];
      if (invalid) {
        event.currentTarget.elements.namedItem("google-" + invalid)?.focus();
        return setError(errors[invalid]);
      }
    }
    submit("complete", details);
  }
  return <form onSubmit={confirm} onChange={() => setError("")} className="mx-auto max-w-md text-us27-brand">
    <fieldset disabled={busy} className="min-w-0 space-y-3">
      <p className="break-words rounded-xl bg-indigo-50 p-3 text-sm font-semibold">{proof.email}</p>
      <p className="text-sm leading-5 text-us27-muted">{linking
        ? "Confirm your UnderSigned mobile number and password. Linking keeps your current subscription, progress and trial dates."
        : "Add your mobile number and a backup password. Paid access starts after payment verification."}</p>
      {!linking && <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm leading-5 text-amber-950">
        <Clock3 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>{proof.automaticTrial
          ? "If eligible, your one-time 24-hour trial starts as soon as you create your account."
          : "Request a 24-hour trial on WhatsApp after registration. It starts after admin approval."}</p>
      </div>}
      {!linking && <AccountField name="google-name" label="Full name" icon={UserRound} autoComplete="name" defaultValue={proof.name} />}
      <AccountField name="google-mobile" label={linking ? "Registered mobile number" : "Mobile number"} icon={Smartphone}
        type="tel" inputMode="numeric" autoComplete={linking ? "username" : "tel-national"} />
      <AccountField name="google-password" label={linking ? "UnderSigned password" : "Create a backup password"}
        type="password" icon={LockKeyhole} autoComplete={linking ? "current-password" : "new-password"}
        hint={linking ? undefined : "Use at least 6 characters."} />
      {linking ? <Link className={accountLink} to={withDestination("/reset-password", destination)}>Reset password</Link>
        : <details className="text-sm"><summary className="cursor-pointer py-3 font-semibold">Account terms and conditions</summary>
          <TermsAndConditions registration /></details>}
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
        <input name="consent" required type="checkbox" className="size-5 shrink-0 accent-us27-brand" />
        {linking ? "Link this Google account to my UnderSigned account." : "I accept the account terms and agree to link Google."}
      </label>
      <FormError message={error} />
      <SubmitAction busy={busy} pending="Confirming…">{linking ? "Link and sign in" : "Create account and sign in"}</SubmitAction>
    </fieldset>
  </form>;
}
ConfirmAccount.propTypes = { proof: PropTypes.object.isRequired, submit: PropTypes.func.isRequired,
  busy: PropTypes.bool.isRequired, destination: PropTypes.string.isRequired };

function GoogleFlow({ destination, disabled, onPending }) {
  const navigate = useNavigate();
  const button = useRef(null);
  const pending = useRef(null);
  const [proof, setProof] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const close = useCallback(() => {
    if (pending.current) return;
    setProof(null);
    setRetry(n => n + 1);
  }, []);

  useEffect(() => () => pending.current?.abort(), []);
  const submit = useCallback(async (step, body) => {
    if (pending.current || disabled) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true); onPending(true);
    setError("");
    try {
      const { data } = await axios.post(endpoint + step, body, { signal: controller.signal, timeout: 20000 });
      if (controller.signal.aborted) return;
      if (step === "verify" && ["link", "register"].includes(data.kind) && data.ticket) {
        setProof(data);
        return;
      }
      acceptAccountSession(data);
      if (step === "complete" && data.trial?.status === "active") {
        toast.success("Your 24-hour trial has started. Check Settings for the expiry time.");
      } else if (step === "complete" && data.trial?.status === "approval_required") {
        toast.info("Account created. Request trial approval on WhatsApp from your dashboard.");
      }
      navigate(destination, { replace: true });
    } catch (e) {
      if (controller.signal.aborted) return;
      setProof(null);
      setError(requestMessage(e, fallback));
      setRetry(n => n + 1);
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) { setBusy(false); onPending(false); }
    }
  }, [destination, disabled, navigate, onPending]);

  useEffect(() => {
    if (disabled || proof || unavailable) return;
    const node = button.current;
    const controller = new AbortController();
    renderGoogleButton(node, body => submit("verify", body), controller.signal)
      .catch(() => { if (!controller.signal.aborted) setUnavailable(true); });
    return () => { controller.abort(); node.replaceChildren(); };
  }, [retry, disabled, proof, submit, unavailable]);

  if (unavailable) return <p className="mb-3 text-sm text-us27-muted">{fallback}</p>;
  return <div className="mb-3 min-w-0">
    <div className="mx-auto flex min-h-10 w-full max-w-[400px] justify-center" ref={button} hidden={busy || disabled} />
    {busy && !proof && <p role="status" className="text-center text-sm">Checking your account…</p>}
    {error && <div className="mt-2">
      <FormError message={error} />
      <a className={accountLink} href="mailto:leapfrog.testseries@gmail.com">Contact support</a>
    </div>}
    <div className="mt-3 flex items-center gap-3 text-xs text-us27-muted">
      <span className="h-px flex-1 bg-us27-line" />or use mobile and password<span className="h-px flex-1 bg-us27-line" />
    </div>
    <Modal open={Boolean(proof)} onClose={close} title={proof?.kind === "link" ? "Confirm your account" : "Finish registration"}>
      {proof && <ConfirmAccount proof={proof} submit={submit} busy={busy} destination={destination} />}
    </Modal>
  </div>;
}
GoogleFlow.propTypes = { destination: PropTypes.string.isRequired, disabled: PropTypes.bool, onPending: PropTypes.func.isRequired };

export default function GoogleSignIn(props) {
  return googleClientId ? <GoogleFlow {...props} /> : null;
}
