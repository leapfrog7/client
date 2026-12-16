import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { currentToken } from "../../auth/session";
import { validateName } from "../../util/registrationValidation";
import { acceptAccountSession, editAccount } from "./accountEditApi";
import SettingsSection from "./SettingsSection";
const fieldClass =
  "mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600";
const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-50";
export default function AccountSecurity({ access, profileName }) {
  const [editor, setEditor] = useState(null),
    [name, setName] = useState(""),
    [currentPassword, setCurrentPassword] = useState(""),
    [newPassword, setNewPassword] = useState(""),
    [confirmPassword, setConfirmPassword] = useState(""),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(null);
  const mounted = useRef(true),
    field = useRef(null),
    pending = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (editor) field.current?.focus();
  }, [editor]);
  const clearSecrets = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShow(false);
  };
  const open = (kind) => {
    clearSecrets();
    setName(profileName);
    setNotice(null);
    setEditor(kind);
  };
  const submit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    setNotice(null);
    let message;
    if (editor === "name") message = validateName(name).error;
    else if (
      newPassword.length < 6 ||
      new TextEncoder().encode(newPassword).length > 72 ||
      /\p{Cc}/u.test(newPassword)
    )
      message =
        "Use at least 6 characters and at most 72 UTF-8 bytes, without control characters.";
    else if (newPassword !== confirmPassword)
      message = "The new passwords do not match.";
    if (!currentPassword) message = "Enter your current password.";
    if (message) {
      setNotice({ error: true, message });
      return;
    }
    const expected = currentToken(),
      kind = editor,
      payload =
        kind === "name"
          ? { name, currentPassword }
          : { currentPassword, newPassword, confirmPassword };
    pending.current = true;
    setBusy(true);
    clearSecrets();
    try {
      const result = await editAccount(kind, payload, expected);
      if (!mounted.current || currentToken() !== expected) return;
      const applied = acceptAccountSession(result, expected);
      if (applied === "session-changed") return;
      setEditor(null);
      setNotice({
        error: applied !== "updated",
        needsSignIn: applied !== "updated",
        message:
          applied === "updated"
            ? result.message
            : "Your account change was saved, but this browser could not retain the updated sign-in. Sign in again using your current password (the new password if you changed it).",
      });
    } catch (error) {
      if (mounted.current && currentToken() === expected)
        setNotice({
          error: true,
          message: error.message,
          needsSignIn: [
            "ACCOUNT_CHANGED",
            "SESSION_EXPIRING",
            "ACCOUNT_CHANGE_UNCONFIRMED",
          ].includes(error.code),
        });
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const enabled = access.accountEditing || {};
  return (
    <SettingsSection
      id="security-settings"
      title="Account security"
      description="Update your name or change your password. Email and mobile corrections remain support-assisted until after the exam."
    >
      {notice && (
        <p
          role={notice.error ? "alert" : "status"}
          className={
            "mb-3 rounded-lg p-3 text-sm leading-6 " +
            (notice.error
              ? "bg-amber-50 text-amber-950"
              : "bg-emerald-50 text-emerald-950")
          }
        >
          {notice.message}
          {notice.needsSignIn ? (
            <Link
              to="/login?returnUrl=%2Fsettings"
              className="mt-2 flex min-h-11 items-center font-semibold underline"
            >
              Sign in again
            </Link>
          ) : null}
        </p>
      )}
      {!enabled.name && !enabled.password ? (
        <p className="text-sm leading-6 text-slate-500">
          {access.tier === "resolving"
            ? "Checking available account options…"
            : "Self-service editing is not available on this server yet. Your sign-in and account details remain unchanged; contact support for help."}
        </p>
      ) : (
        <>
          {!editor ? (
            <div className="flex flex-wrap gap-2">
              {enabled.name && (
                <button
                  type="button"
                  onClick={() => open("name")}
                  className={buttonClass}
                >
                  Edit name
                </button>
              )}
              {enabled.password && (
                <button
                  type="button"
                  onClick={() => open("password")}
                  className={buttonClass}
                >
                  Change password
                </button>
              )}
            </div>
          ) : (
            <form
              onSubmit={submit}
              className="min-w-0 space-y-3"
              aria-label={editor === "name" ? "Edit name" : "Change password"}
            >
              {editor === "name" ? (
                <label className="block text-sm font-medium text-slate-700">
                  Name
                  <input
                    ref={field}
                    name="name"
                    autoComplete="name"
                    maxLength={160}
                    required
                    disabled={busy}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={fieldClass}
                  />
                </label>
              ) : (
                <p className="text-xs leading-5 text-slate-500">
                  Other website sessions will need to sign in again after this
                  change. This browser keeps its existing sign-in expiry. Your
                  paid access, trial dates, progress and separate mock-test
                  login are unchanged.
                </p>
              )}
              <label className="block text-sm font-medium text-slate-700">
                Current password
                <input
                  ref={editor === "password" ? field : undefined}
                  type={show ? "text" : "password"}
                  name="currentPassword"
                  autoComplete="current-password"
                  maxLength={1024}
                  required
                  disabled={busy}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={fieldClass}
                />
              </label>
              {editor === "password" && (
                <>
                  <label className="block text-sm font-medium text-slate-700">
                    New password
                    <input
                      type={show ? "text" : "password"}
                      name="newPassword"
                      autoComplete="new-password"
                      maxLength={72}
                      required
                      disabled={busy}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={fieldClass}
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">
                    Confirm new password
                    <input
                      type={show ? "text" : "password"}
                      name="confirmPassword"
                      autoComplete="new-password"
                      maxLength={72}
                      required
                      disabled={busy}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={fieldClass}
                    />
                  </label>
                </>
              )}
              <button
                type="button"
                aria-pressed={show}
                onClick={() => setShow((value) => !value)}
                className={buttonClass}
              >
                {show ? "Hide passwords" : "Show passwords"}
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className={
                    buttonClass +
                    " border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700"
                  }
                >
                  {busy
                    ? "Saving…"
                    : editor === "name"
                      ? "Save name"
                      : "Save new password"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    clearSecrets();
                    setEditor(null);
                    setNotice(null);
                  }}
                  className={buttonClass}
                >
                  Cancel
                </button>
              </div>
              <Link
                to="/reset-password"
                className="inline-flex min-h-11 items-center text-sm font-medium text-indigo-700 hover:underline"
              >
                Forgot current password?
              </Link>
            </form>
          )}
        </>
      )}
    </SettingsSection>
  );
}
AccountSecurity.propTypes = {
  access: PropTypes.object.isRequired,
  profileName: PropTypes.string.isRequired,
};
