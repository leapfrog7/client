import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowRight, CircleCheck, LockKeyhole, Mail, Smartphone, UserRound } from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../util/serverConfig";
import { validateRegistration } from "../util/registrationValidation";
import { accountLink, registrationChoice, requestMessage } from "../auth/accountFlow";
import { AccountPage, AccountField, AccountHeading, FormError, SubmitAction } from "../components/account/AccountUI";
import GoogleSignIn from "../components/account/GoogleSignIn";
import PlanChoice from "../components/account/PlanChoice";
import TrialApprovalNotice from "../components/TrialApprovalNotice";
import { formatRupees } from "../components/subscription/ldceOfferDraft";
import Modal from "../components/common/Modal";
import TermsAndConditions from "../components/TermsAndConditions";
import { HomeLink } from "../components/homepage/HomeControls";

export default function Register() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const { plan, login, destination } = registrationChoice(location);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [terms, setTerms] = useState(false);
  const closeTerms = useCallback(() => setTerms(false), []);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const pending = useRef(false);
  const success = useRef(null);

  useEffect(() => { if (created) success.current?.focus(); }, [created]);

  function selectPlan(id) {
    const query = new URLSearchParams(params);
    query.set("plan", id);
    setParams(query, { replace: true, preventScrollReset: true });
  }

  function showErrors(form, fields) {
    setErrors(fields);
    const first = Array.from(form.elements).find(input => fields[input.name]);
    requestAnimationFrame(() => first?.focus());
  }

  async function register(event) {
    event.preventDefault();
    if (pending.current || googleBusy) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const { data, errors: fields } = validateRegistration(values);
    if (!values.agree) fields.agree = "Accept the account terms to continue.";
    setMessage("");
    if (Object.keys(fields).length) return showErrors(form, fields);
    setErrors({});
    pending.current = true;
    setBusy(true);
    try {
      const { name, email, mobile, password } = data;
      await axios.post(API_BASE_URL + "/register", { name, email, mobile, password }, { timeout: 20000 });
      setCreated({ mobile, login, plan });
    } catch (error) {
      setMessage(requestMessage(error, "We couldn’t confirm registration. Try signing in before submitting again."));
      const fieldErrors = error.response?.data?.errors;
      if (fieldErrors && typeof fieldErrors === "object") showErrors(form, fieldErrors);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  if (created) return (
    <AccountPage title="Account created" route="register" description="Sign in to your UnderSigned account.">
      <div tabIndex={-1} ref={success} className="outline-none">
        <CircleCheck aria-hidden="true" className="mb-4 size-10 text-emerald-700" />
        <AccountHeading title="Your account is ready">
          {created.plan ? "Sign in to review " + created.plan.name + " · " + formatRupees(created.plan.amount) + ". Paid access starts after payment verification."
            : "Sign in with your registered mobile number and password."}
        </AccountHeading>
        <HomeLink to={created.login} state={{ mobile: created.mobile }} variant="primary" className="w-full">
          {created.plan ? "Sign in to continue" : "Sign in"} <ArrowRight aria-hidden="true" className="size-4" />
        </HomeLink>
        {!created.plan && <div className="mt-5"><TrialApprovalNotice compact mobile={created.mobile} /></div>}
      </div>
    </AccountPage>
  );

  const choice = { selected: plan, onSelect: selectPlan, disabled: busy || googleBusy };
  return (
    <AccountPage title="Create your account" route="register" description="Create your UnderSigned account for Section Officers LDCE practice. Choose a trial or a paid plan."
      aside={<PlanChoice {...choice} />}>
      <AccountHeading title="Create your account">
        Already registered? <Link to={login} className={accountLink}>Sign in <ArrowRight aria-hidden="true" className="size-4" /></Link>
      </AccountHeading>
      <PlanChoice compact {...choice} />
      <GoogleSignIn destination={destination} disabled={busy} onPending={setGoogleBusy} />
      <form noValidate onSubmit={register} onChange={event => {
        const key = event.target.name;
        if (errors[key]) setErrors(previous => ({ ...previous, [key]: undefined }));
        setMessage("");
      }}>
        <fieldset className="min-w-0 space-y-3 sm:space-y-3.5" disabled={busy || googleBusy}>
          <AccountField name="name" label="Full name" icon={UserRound} autoComplete="name" error={errors.name} />
          <AccountField name="mobile" label="Mobile number" icon={Smartphone} type="tel" inputMode="numeric"
            autoComplete="tel-national" placeholder="10-digit number for sign-in" error={errors.mobile} />
          <AccountField name="email" label="Email address" icon={Mail} type="email" autoComplete="email"
            placeholder="For password recovery" error={errors.email} />
          <AccountField name="password" label="Create a password" icon={LockKeyhole} type="password"
            autoComplete="new-password" hint="Use at least 6 characters." error={errors.password} />
          <div>
            <div className="flex flex-wrap items-center text-sm">
              <label className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="checkbox" name="agree" required aria-invalid={Boolean(errors.agree)}
                  aria-describedby={errors.agree ? "terms-error" : undefined} className="size-5 accent-us27-brand" />
                I agree to the<span className="sr-only"> account terms and conditions</span>
              </label>
              <button type="button" onClick={() => setTerms(true)} className={accountLink}>Terms &amp; Conditions</button>
            </div>
            {errors.agree && <p id="terms-error" className="text-sm text-rose-800">{errors.agree}</p>}
          </div>
          <FormError message={message} />
          <SubmitAction busy={busy} pending="Creating account…">Create account</SubmitAction>
        </fieldset>
      </form>
      <Modal open={terms} onClose={closeTerms} title="Account terms">
        <TermsAndConditions registration />
      </Modal>
    </AccountPage>
  );
}
