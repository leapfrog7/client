import { useLocation, useNavigate, Link } from "react-router-dom";
import { useRef, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { ArrowRight, LockKeyhole, Smartphone } from "lucide-react";
import { API_BASE_URL } from "../util/serverConfig";
import GoogleSignIn from "./account/GoogleSignIn";
import { acceptAccountSession, accountDestination, accountLink, planForDestination, requestMessage, withDestination } from "../auth/accountFlow";
import { AccountPage, AccountField, AccountHeading, FormError, SubmitAction } from "./account/AccountUI";
import { HomeLink } from "./homepage/HomeControls";

export default function Login({ verifyToken }) {
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = accountDestination(location);
  const plan = planForDestination(returnUrl);
  const [error, setError] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  async function signIn(endpoint, credentials, destination) {
    if (pending.current || googleBusy) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const { data } = await axios.post(API_BASE_URL + endpoint, credentials, { timeout: 20000 });
      acceptAccountSession(data, credentials.mobile);
      verifyToken?.();
      navigate(destination, { replace: true });
    } catch (err) {
      setError(requestMessage(err, "We couldn’t sign you in. Check your details and connection, then try again."));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const mobile = values.get("mobile").trim();
    if (!mobile) return setError("Enter your registered mobile number.");
    void signIn("/login", { mobile, password: values.get("password") }, returnUrl);
  }

  return (
    <AccountPage title="Sign in" route="login" description="Sign in with your registered mobile number to continue your UnderSigned preparation."
      aside={<aside className="hidden h-full flex-col justify-center rounded-l-3xl bg-gradient-to-br from-indigo-50 to-slate-50 px-10 py-12 lg:flex">
        <img src="/newHome.png" width="943" height="555" alt="" className="mx-auto w-full max-w-sm" />
        <h2 className="mt-7 text-2xl font-bold tracking-tight text-us27-brand">Pick up where you left off</h2>
        <p className="mt-2 leading-7 text-us27-muted">Return to your practice, saved questions and results with the same account.</p>
      </aside>}>
      <AccountHeading title="Welcome back">
        {plan ? "Sign in to continue with " + plan.name + "." : "Use your registered mobile number to sign in."}
      </AccountHeading>
        <GoogleSignIn destination={returnUrl} disabled={busy} onPending={setGoogleBusy} />
        <form onSubmit={submit} onChange={() => setError("")}>
          <fieldset disabled={busy || googleBusy} className="min-w-0 space-y-4">
            <AccountField label="Mobile number" name="mobile" icon={Smartphone} type="tel" inputMode="numeric"
              autoComplete="username" defaultValue={location.state?.mobile || ""} />
            <div>
              <AccountField label="Password" name="password" type="password" icon={LockKeyhole} autoComplete="current-password" />
              <div className="flex justify-end"><Link className={accountLink} to={withDestination("/reset-password", returnUrl)}>Reset password</Link></div>
            </div>
            <FormError message={error} />
            <SubmitAction busy={busy} pending="Signing in…">Sign in</SubmitAction>
          </fieldset>
        </form>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-us27-line pt-5 text-sm text-us27-muted">
          New to UnderSigned?
          <HomeLink to={withDestination("/register", returnUrl)}>Create account <ArrowRight className="size-4" aria-hidden="true" /></HomeLink>
        </div>
      <div className="mt-2 text-center text-sm text-us27-muted">By signing in, you agree to our
        <Link to="/terms" className={accountLink}>Terms &amp; Conditions</Link>
        <Link to="/PrivacyPolicy" className={accountLink}>Privacy Policy</Link>
      </div>
    </AccountPage>
  );
}
Login.propTypes = { verifyToken: PropTypes.func };
