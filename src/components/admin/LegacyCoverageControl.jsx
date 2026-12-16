import { useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { ADMIN_ACTION, ADMIN_INPUT, ADMIN_SELECT } from "../../pages/Admin/components/AdminUi";
import { legacyCoverageOptions } from "../subscription/legacyCoverageLabels";

export default function LegacyCoverageControl({ userId, record, baseUrl, authHeaders, onSaved, onBusy }) {
  const [code, setCode] = useState(record?.code ?? "unconfirmed");
  const [lastAccessDate, setLastAccessDate] = useState(record?.accessEndsAt
    ? new Date(new Date(record.accessEndsAt).getTime() - 1 + 19800000).toISOString().slice(0, 10) : "");
  const canEnd = ["legacy_25_26", "legacy_26_only", "legacy_26_27_confirmed"].includes(code);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveCoverage(event) {
    event.preventDefault();
    onBusy?.(true);
    setSaving(true);
    setMessage("");
    try {
      const { data } = await axios.patch(
        baseUrl + "userManagement/" + encodeURIComponent(userId) + "/ldce-coverage",
        { code, reason: reason.trim(), revision: record?.revision ?? 0, ...(canEnd && lastAccessDate ? { lastAccessDate } : {}) },
        { ...authHeaders, timeout: 15000 },
      );
      if (data._id !== userId ||
          data.legacyLdceCoverage?.code !== code ||
          !Number.isSafeInteger(data.legacyLdceCoverage.revision)) {
        throw new Error("Unexpected coverage response");
      }
      onSaved(userId, data.legacyLdceCoverage);
      setReason("");
      setMessage("Exam coverage saved.");
    } catch (error) {
      setMessage(error.response?.data?.msg || "The update could not be confirmed. Reload the account before retrying.");
    } finally {
      onBusy?.(false);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveCoverage} className="mt-5 space-y-3 border-t border-slate-200 pt-4">
      <h3 className="font-semibold text-slate-900">Legacy LDCE coverage</h3>
      <p className="text-sm leading-6 text-slate-600">
        Activation dates determine standard coverage. Use this only for a documented exception. Selecting a last cycle of 2026 ends existing access immediately. A confirmed 2027 extension overrides an earlier activation date. Separate grants are unaffected.
      </p>
      <label className="block text-sm font-medium">
        Coverage decision
        <select value={code} onChange={(event) => setCode(event.target.value)} className={ADMIN_SELECT + " mt-1 w-full rounded-lg border px-3 py-2"} disabled={saving}>
          {legacyCoverageOptions.map((option) => <option key={option.code} value={option.code}>{option.label}</option>)}
        </select>
      </label>
      {canEnd && <label className="block text-sm font-medium">
        Verified last day of access (IST)
        <input type="date" value={lastAccessDate} onChange={event => setLastAccessDate(event.target.value)}
          disabled={saving} className={ADMIN_INPUT + " mt-1 min-h-11 w-full rounded-lg border px-3 py-2"} />
      </label>}
      <label className="block text-sm font-medium">
        Evidence reference
        <input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={200}
          placeholder="Purchase or result verification reference" disabled={saving}
          className={ADMIN_INPUT + " mt-1 w-full rounded-lg border px-3 py-2"} />
      </label>
      <button type="submit" disabled={saving || reason.trim().length < 5}
        className={ADMIN_ACTION + " rounded-lg bg-us27-brand px-4 py-2 text-white disabled:opacity-50"}>
        {saving ? "Saving…" : "Save exam coverage"}
      </button>
      {message && <p role="status" className="text-sm text-slate-700">{message}</p>}
    </form>
  );
}

LegacyCoverageControl.propTypes = {
  userId: PropTypes.string.isRequired,
  record: PropTypes.shape({ code: PropTypes.string, revision: PropTypes.number, accessEndsAt: PropTypes.string }),
  baseUrl: PropTypes.string.isRequired,
  authHeaders: PropTypes.object.isRequired,
  onBusy: PropTypes.func,
  onSaved: PropTypes.func.isRequired,
};
