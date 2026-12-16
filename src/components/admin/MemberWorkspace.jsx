import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FiActivity, FiBookOpen, FiShield, FiUser } from "react-icons/fi";
import { AdminDialog } from "../../pages/Admin/components/AdminUi";
import { ldceRequest } from "../subscription/ldceApi";
import { Account, Access, SignIn, Activity } from "./MemberSections";
import MemberAction from "./MemberAction";
import { quiet } from "./memberDisplay";

const tabs = [["Account", FiUser], ["Sign-in", FiShield], ["Access", FiBookOpen], ["Activity", FiActivity]];
function confirmed(id, suffix, response, payload) {
  if (suffix === "/workspace") return response?.saved === true;
  if (suffix === "/trial-access") return response?.user?._id === id && !!response.user.trialExpiresAt;
  if (suffix === "/reset-password/v2") return response?.resetContract === "explicit-password-v2" && response.user?._id === id;
  if (suffix === "/legacy-access") return response?._id === id && response.paymentMade === payload.paymentMade;
  return response?._id === id;
}

export default function MemberWorkspace({ id, initialTab, onClose, onChange }) {
  const [tab, setTab] = useState(initialTab), [intent, setIntent] = useState(null);
  const [page, setPage] = useState(1), [refresh, setRefresh] = useState(0);
  const [user, setUser] = useState(null), [busy, setBusy] = useState(false);
  const [error, setError] = useState(""), [message, setMessage] = useState("");
  const saving = useRef(false), alert = useRef(null);
  const path = "/userManagement/" + id;
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setUser(null);
    ldceRequest("get", path + "/workspace?page=" + page, undefined, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      if (data?._id !== id || !Number.isSafeInteger(data.version) || !data.google || !data.activity || !data.subscription)
        throw new Error("This server cannot confirm the account. Refresh to try again.");
      setUser(data);
    }).catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [id, page, path, refresh]);
  useEffect(() => { if (error) alert.current?.focus(); }, [error]);
  function start(action, grant) { setMessage(""); setError(""); setIntent({ action, grant }); }
  function reload() { setIntent(null); setPage(1); setRefresh(r => r + 1); }
  function saved() {
    setMessage("Account updated. The change is recorded in Activity.");
    reload();
    onChange();
  }
  async function save(suffix, body) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const data = await ldceRequest("patch", path + suffix, body);
      if (!confirmed(id, suffix, data, body)) throw new Error("Change unconfirmed. Refresh the account before retrying.");
      saved();
    } catch (err) { setError(err.message); }
    finally { saving.current = false; setBusy(false); }
  }
  return <AdminDialog wide title={user?.name || "Learner account"} busy={busy} onClose={onClose}
    description={user ? user.mobile + (user.suspended ? " · Suspended" : "") : undefined}>
    <div className="space-y-4 text-sm leading-5 text-slate-700">
      {error && <div role="alert" ref={alert} tabIndex={-1} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-rose-50 p-3 text-rose-900">
        {error}<button className={quiet} onClick={reload}>Refresh account</button></div>}
      {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-emerald-900">{message}</p>}
      {!user && !error && <p role="status">Loading account…</p>}
      {user && (intent ? <MemberAction user={user} intent={intent} cancel={() => { setIntent(null); setError(""); }} save={save} /> :
        <>
          <div className="grid grid-cols-4 gap-1 border-b border-slate-200" aria-label="Account sections">
            {tabs.map(([label,Icon]) => <button key={label} aria-pressed={label === tab}
              onClick={() => { setTab(label); setMessage(""); if (page !== 1) setPage(1); }}
              className={"flex min-h-11 flex-col items-center justify-center gap-1 rounded-t-lg border-b-2 py-2 text-xs font-semibold sm:flex-row sm:gap-2 sm:text-sm " +
                (label === tab ? "border-us27-brand bg-indigo-50 text-us27-brand" : "border-transparent text-slate-600 hover:bg-slate-50")}>
              <Icon size={16} aria-hidden />{label}
            </button>)}
          </div>
          {tab === "Account" && <Account user={user} start={start} save={save} />}
          {tab === "Sign-in" && <SignIn user={user} start={start} />}
          {tab === "Access" && <Access user={user} start={start} saved={saved} setBusy={setBusy} />}
          {tab === "Activity" && <Activity user={user} go={setPage} />}
        </>
      )}
    </div>
  </AdminDialog>;
}
MemberWorkspace.propTypes = {
  id: PropTypes.string.isRequired, initialTab: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired, onChange: PropTypes.func.isRequired,
};
