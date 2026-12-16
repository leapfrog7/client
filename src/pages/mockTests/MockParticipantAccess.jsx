import { useEffect, useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FiUser } from "react-icons/fi";
import { HomeButton } from "../../components/homepage/HomeControls";
import { focus } from "../../components/navigation/ui";
import { openMockSession } from "./mockPublicApi";
import { getMockSession, setMockSession, clearMockSession } from "./mockSession";
import { readSession } from "../../auth/session";
const legacyInput = "mt-1 block w-full rounded-lg border border-slate-300 p-3 text-slate-900";
export default function MockParticipantAccess({ onReady, forResults = false, forStart = false, desktopEntry = false }) {
  const inputClass = forStart ? "mt-1 block min-h-11 w-full min-w-0 rounded-md border border-us27-line px-3 py-2 text-us27-ink " + focus : legacyInput;
  const id = useId();
  const callback = useRef(onReady); callback.current = onReady;
  const [session, setSession] = useState(getMockSession);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ mobile: "", username: "", password: "", confirm: "", code: "" });
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { callback.current(getMockSession()); }, []);
  async function connect(event, member = false) {
    event?.preventDefault(); setError("");
    if (!member && mode !== "login" && form.password !== form.confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const response = await openMockSession(member ? { mode: "member" } : { mode, mobile: form.mobile, username: form.username, code: form.code,
          passwordBase64: btoa(Array.from(new TextEncoder().encode(form.password), byte => String.fromCharCode(byte)).join("")) },
        member ? localStorage.getItem("jwtToken") : null);
      setMockSession(response.data, remember);
      setSession(response.data); setForm(prev => ({ ...prev, password: "", confirm: "", code: "" }));
      callback.current(response.data);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function disconnect() { clearMockSession(); setSession(null); callback.current(null); }
  if ((forResults || forStart) && session) {
    return (
      <div className={"flex min-w-0 flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-lg bg-slate-50 px-3.5 py-2.5 sm:px-5 " +
        (desktopEntry ? "lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:gap-x-3 lg:bg-white lg:px-3.5 lg:py-3 lg:ring-1 lg:ring-inset lg:ring-us27-line" : "")}>
        {desktopEntry && (
          <span className="hidden h-9 w-9 place-items-center rounded-md bg-us27-brand/5 text-us27-brand lg:grid">
            <FiUser aria-hidden="true" className="h-5 w-5" />
          </span>
        )}
        <p className="min-w-0 text-us27-muted [overflow-wrap:anywhere]">
          <span className={desktopEntry ? "lg:block lg:text-sm" : undefined}>Continuing as </span>
          <strong className={"text-us27-brand " + (desktopEntry ? "lg:block" : "")}>{session.account.username}</strong>
          <span className={desktopEntry ? "lg:hidden" : undefined}> · </span>
          <span className={desktopEntry ? "lg:block lg:text-sm lg:tabular-nums" : undefined}>{session.account.mobile}</span>
        </p>
        <HomeButton onClick={disconnect} className={desktopEntry ?
          "lg:col-start-2 lg:justify-self-start lg:!px-2.5 lg:!text-sm lg:border-transparent lg:bg-us27-brand/5 lg:hover:bg-us27-brand/10" : undefined}>
          Use another mobile
        </HomeButton>
      </div>
    );
  }
  const Panel = forStart ? "div" : "section";
  const member = readSession();
  const submitLabel = busy ? "Please wait..." : mode === "login" ? "Continue" : mode === "register" ? "Set up participant" : "Set password and recover";
  return <Panel className={forStart ? "min-w-0" : "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"}>
    {!forStart && <h2 className="text-lg font-bold">{forResults ? "Sign in to see your results" : "Mock participant"}</h2>}
    <p className={forStart ? "text-sm leading-relaxed text-us27-muted" : "mt-2 text-sm text-slate-600"}>{forStart
      ? "Use a mock profile or your UnderSigned account. This mock is free. Your display name appears on the public leaderboard."
      : forResults
      ? "Use the mock profile or UnderSigned account you took the test with."
      : "Free for everyone. No Undersigned membership, payment or active trial is needed. Registered users can use their existing mobile/password. New guests choose a mock password. Your display name appears on the public leaderboard."}</p>
    {session ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p>Continuing as <strong>{session.account.username}</strong> · {session.account.mobile}</p>
      <button type="button" className="underline" onClick={disconnect}>Use another mobile</button>
    </div> : <>
      {forStart && member && (
        <HomeButton onClick={() => connect(null, true)} disabled={busy} className={"mt-3 " + (desktopEntry ? "lg:w-full" : "")}>
          Continue with my Undersigned account
        </HomeButton>
      )}
      <div className={forStart ? "my-3 flex min-w-0 flex-wrap gap-2" : "my-4 flex flex-wrap gap-3"}>
        {[["login", "Returning participant"], ["register", "New participant"], ["recover", "Recover access"]].map(([value, label]) => forStart ? (
          <HomeButton key={value} variant={mode === value ? "primary" : "secondary"} aria-pressed={mode === value}
            disabled={busy} onClick={() => { setMode(value); setError(""); }}>{label}</HomeButton>
        ) : (
          <button type="button" key={value} aria-pressed={mode === value} disabled={busy} onClick={() => { setMode(value); setError(""); }}
            className={mode === value ? "rounded-lg bg-teal-700 px-3 py-2 text-sm text-white" : "rounded-lg border px-3 py-2 text-sm"}>{label}</button>))}
      </div>
      {!forStart && member ? <button type="button" disabled={busy} onClick={() => connect(null, true)} className="mb-4 rounded-lg border border-teal-600 p-3 text-teal-800">Continue with my Undersigned account</button> : null}
      <form onSubmit={connect} className={forStart ? "space-y-3" : "space-y-4"}>
        <label className="block text-sm font-semibold" htmlFor={id + "-mobile"}>Mobile Number
          <input className={inputClass} id={id + "-mobile"} name="mobile" autoComplete="username" inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" required value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "") })} />
        </label>
        {mode === "register" ? <label className="block text-sm font-semibold" htmlFor={id + "-name"}>Name
          <input className={inputClass} id={id + "-name"} name="name" autoComplete="name" minLength={2} maxLength={80} required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
        </label> : null}
        {mode === "recover" ? <>
          <p className="text-sm text-slate-600">For earlier name/mobile records or a forgotten password, ask the administrator for a private recovery code after verifying your identity. Existing attempts will be kept.</p>
          <label className="block text-sm font-semibold" htmlFor={id + "-code"}>Recovery code
            <input className={inputClass} id={id + "-code"} autoComplete="off" required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.trim() })} />
          </label>
        </> : null}
        <label className="block text-sm font-semibold" htmlFor={id + "-password"}>{mode === "login" ? "Mock password" : "Choose mock password"}
          <input className={inputClass} type="password" id={id + "-password"} name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? 1 : 8} maxLength={128} required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        </label>
        {mode !== "login" ? <label className="block text-sm font-semibold" htmlFor={id + "-confirm"}>Confirm password
          <input className={inputClass} type="password" id={id + "-confirm"} name="confirmPassword" autoComplete="new-password" required value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
        </label> : null}
        <label className={"flex items-center gap-2 text-sm" + (forStart ? " min-h-11" : "")}><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />Remember me on this device</label>
        {forStart ? <HomeButton type="submit" disabled={busy} variant="text" className={desktopEntry ? "lg:w-full" : undefined}>
          {submitLabel}
        </HomeButton> : <button type="submit" disabled={busy} className="rounded-lg bg-teal-700 px-5 py-3 font-bold text-white disabled:opacity-50">
          {submitLabel}
        </button>}
      </form>
    </>}
    {error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}
  </Panel>;
}
MockParticipantAccess.propTypes = {
  onReady: PropTypes.func.isRequired,
  forResults: PropTypes.bool,
  forStart: PropTypes.bool,
  desktopEntry: PropTypes.bool,
};
