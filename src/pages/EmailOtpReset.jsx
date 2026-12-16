import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, CircleCheck, KeyRound, LockKeyhole, Mail, MailCheck } from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../util/serverConfig";
import { accountDestination, accountLink, requestMessage, withDestination } from "../auth/accountFlow";
import { AccountPage, AccountField, AccountHeading, FormError, SubmitAction } from "../components/account/AccountUI";
import { HomeLink } from "../components/homepage/HomeControls";

export default function EmailOtpReset() {
  const location = useLocation();
  const login = withDestination("/login", accountDestination(location));
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("email");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const [retryAt, setRetryAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const pending = useRef(false);
  const panel = useRef(null);
  const verifying = step === "code";
  const complete = step === "done";
  const Icon = complete ? CircleCheck : verifying ? MailCheck : KeyRound;
  const title = complete ? "Password updated" : verifying ? "Check your email" : "Reset your password";

  useEffect(() => {
    if (retryAt <= Date.now()) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [retryAt]);

  useEffect(() => {
    if (step !== "email") panel.current?.focus();
  }, [step]);

  async function request(mode, fields) {
    if (pending.current) return;
    pending.current = true;
    setBusy(mode);
    setError("");
    try {
      const endpoint = mode === "verify" ? "verify-reset-otp" : "send-reset-otp";
      await axios.post(API_BASE_URL + "/auth/" + endpoint, fields, { timeout: 20000 });
      if (mode === "verify") {
        setRetryAt(0);
        setEmail("");
        setStep("done");
      } else {
        setResent(mode === "resend");
        setRetryAt(Date.now() + 60000);
        setSeconds(60);
        setStep("code");
      }
    } catch (err) {
      setError(requestMessage(err, mode === "verify"
        ? "We couldn’t confirm the reset. Try signing in with your new password before requesting another code."
        : "We couldn’t request a code. Check your connection and try again."));
    } finally {
      setBusy("");
      pending.current = false;
    }
  }

  function submit(event) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!verifying) return void request("send", { email: address });
    const values = new FormData(event.currentTarget);
    const otp = values.get("otp").trim();
    const newPassword = values.get("newPassword");
    if (!/^\d{6}$/.test(otp)) return setError("Enter the six digits from the email.");
    if (newPassword.length < 6 || new TextEncoder().encode(newPassword).length > 72)
      return setError("Use at least 6 characters and no more than 72 UTF-8 bytes.");
    void request("verify", { email: address, otp, newPassword });
  }

  return (
    <AccountPage title={title} route="reset-password" description="Recover your UnderSigned account using your registered email.">
      <div ref={panel} tabIndex={-1} className="outline-none">
        <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-yellow-100 text-us27-brand"><Icon aria-hidden="true" /></span>
        <AccountHeading title={title}>
          {complete ? "Earlier sessions have ended. Sign in with your mobile number and new password."
            : verifying ? <>If <strong>{email.trim()}</strong> matches an account, look for a six-digit code. It expires in 10 minutes. Check your spam folder too.</>
              : "Enter your registered email to request a one-time code."}
        </AccountHeading>
        {complete ? <HomeLink to={login} variant="primary" className="w-full">Sign in</HomeLink> :
          <form onSubmit={submit} onChange={() => setError("")}>
            <fieldset disabled={Boolean(busy)} className="min-w-0 space-y-4">
              {verifying ? <>
                {resent && <p role="status" className="text-sm text-us27-muted">Code requested again. Use the latest email.</p>}
                <AccountField key={retryAt} name="otp" label="Verification code" icon={MailCheck} inputMode="numeric" autoComplete="one-time-code" />
                <AccountField name="newPassword" label="New password" icon={LockKeyhole} type="password"
                  autoComplete="new-password" hint="Use at least 6 characters." />
              </> : <AccountField name="email" label="Registered email" type="email" autoComplete="email" icon={Mail}
                value={email} onChange={event => setEmail(event.target.value)} />}
              <FormError message={error} />
              <SubmitAction busy={Boolean(busy)} pending={busy === "verify" ? "Updating password…" : "Requesting code…"}>
                {verifying ? "Update password" : "Send code"}
              </SubmitAction>
              {verifying && <div className="flex flex-wrap justify-between">
                <button type="button" className={accountLink} onClick={() => {
                  setStep("email"); setError(""); setResent(false);
                }}>Change email</button>
                <button type="button" disabled={seconds > 0} className={accountLink + " disabled:opacity-60"}
                  onClick={() => request("resend", { email: email.trim().toLowerCase() })}>
                  {seconds ? "Resend in " + seconds + "s" : "Resend code"}
                </button>
              </div>}
            </fieldset>
            <Link to={login} className={accountLink + " mt-3"}><ArrowLeft className="size-4" aria-hidden="true" />Back to sign in</Link>
          </form>}
      </div>
    </AccountPage>
  );
}
