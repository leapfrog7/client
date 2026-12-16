import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { FiPlus, FiRefreshCw, FiMapPin, FiAlertCircle } from "react-icons/fi";
import { readSession, currentToken } from "../../auth/session";
import CghsDialog from "../../components/Tools/cghs/CghsDialog";
import AddCghsUnitForm from "./cghsComponents/AddCghsUnitForm";
import EditCghsUnitModal from "./cghsComponents/EditCghsUnitModal";
import CghsUnitList from "./cghsComponents/CghsUnitList";
import {
  UNIT_API,
  cityChoices,
  needsReview,
  apiMessage,
} from "./cghsComponents/cghsAdminUtils";
export default function CghsUnitManagement() {
  const [units, setUnits] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [mode, setMode] = useState(""),
    [editingUnit, setEditingUnit] = useState(null),
    [deleteUnit, setDeleteUnit] = useState(null),
    [deleting, setDeleting] = useState(false),
    [deleteError, setDeleteError] = useState(""),
    [notice, setNotice] = useState(""),
    [listVersion, setListVersion] = useState(0);
  const fetchRequest = useRef(null),
    deletePending = useRef(false),
    token = currentToken(),
    session = readSession(token),
    authorized = Boolean(
      session && String(session.userType).toLowerCase() === "admin",
    );
  const fetchUnits = useCallback(async () => {
    if (!authorized) return;
    fetchRequest.current?.abort();
    const controller = new AbortController();
    fetchRequest.current = controller;
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(UNIT_API, {
        headers: { Authorization: "Bearer " + token },
        signal: controller.signal,
        timeout: 15000,
      });
      if (!Array.isArray(response.data))
        throw new Error("Invalid directory response");
      if (!controller.signal.aborted) setUnits(response.data);
    } catch (err) {
      if (!controller.signal.aborted)
        setError(
          apiMessage(
            err,
            "The directory could not be loaded. Check your connection and retry.",
          ),
        );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [authorized, token]);
  useEffect(() => {
    fetchUnits();
    return () => fetchRequest.current?.abort();
  }, [fetchUnits]);
  const cities = useMemo(() => cityChoices(units), [units]),
    attention = units.filter(needsReview).length;
  function closeEditor() {
    setMode("");
    setEditingUnit(null);
  }
  async function saved(doc, editing) {
    if (doc?._id && doc.name) {
      fetchRequest.current?.abort();
      setLoading(false);
      setError("");
      setUnits((prev) =>
        editing
          ? prev.map((u) => (u._id === doc._id ? doc : u))
          : [doc, ...prev],
      );
    } else await fetchUnits();
    setNotice(editing ? "Unit changes saved." : "Unit added to the directory.");
    if (!editing) setListVersion((v) => v + 1);
    closeEditor();
  }
  async function remove() {
    if (deletePending.current || !deleteUnit) return;
    deletePending.current = true;
    setDeleting(true);
    setDeleteError("");
    try {
      await axios.delete(UNIT_API + "/" + deleteUnit._id, {
        headers: { Authorization: "Bearer " + currentToken() },
        timeout: 15000,
      });
      fetchRequest.current?.abort();
      setLoading(false);
      setError("");
      setUnits((prev) => prev.filter((u) => u._id !== deleteUnit._id));
      setNotice("Unit deleted from the directory.");
      setDeleteUnit(null);
    } catch (err) {
      setDeleteError(
        apiMessage(
          err,
          "The deletion could not be confirmed. Reload the directory before retrying.",
        ),
      );
    } finally {
      deletePending.current = false;
      setDeleting(false);
    }
  }
  if (!authorized)
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        Please sign in with an administrator account to manage CGHS units.
      </div>
    );
  return (
    <section
      aria-labelledby="unit-management-heading"
      className="min-w-0 space-y-4 rounded-2xl bg-slate-50/80 p-3 text-slate-900 sm:p-5 [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-indigo-500 [&_:focus-visible]:outline-offset-2"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-indigo-700">
            <FiMapPin aria-hidden="true" size={17} />
          </span>
          <div>
            <h1
              id="unit-management-heading"
              className="!font-sans text-[17px] font-semibold leading-6 sm:text-xl"
            >
              CGHS Unit Management
            </h1>
            <p className="mt-0.5 text-xs leading-5 text-slate-500">
              Manage hospitals, labs and their directory details.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchUnits}
            disabled={loading}
            aria-label="Reload units"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 disabled:opacity-40"
          >
            <FiRefreshCw aria-hidden="true" size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingUnit(null);
              setMode("add");
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-indigo-700 px-3 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            <FiPlus aria-hidden="true" size={15} />
            Add unit
          </button>
        </div>
      </header>
      {units.length > 0 || (!loading && !error) ? (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
          <span>
            <strong className="text-slate-800">{units.length}</strong> units
          </span>
          <span>
            <strong className="text-slate-800">
              {units.filter((u) => u.status === "Active").length}
            </strong>{" "}
            active
          </span>
          <span>
            <strong className="text-slate-800">{attention}</strong> need review
          </span>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500">
          {loading ? "Loading totals…" : "Totals unavailable"}
        </p>
      )}
      {notice ? (
        <p
          role="status"
          className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
        >
          {notice}
        </p>
      ) : null}
      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <p className="flex items-start gap-2">
            <FiAlertCircle aria-hidden="true" className="mt-0.5 shrink-0" />
            {error}
            {units.length ? " Previously loaded units are shown below." : ""}
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={fetchUnits}
            className="min-h-8 rounded-lg border border-amber-200 bg-white px-3 font-semibold"
          >
            Retry loading units
          </button>
        </div>
      ) : null}
      {loading && !units.length ? (
        <p
          role="status"
          className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500"
        >
          Loading directory…
        </p>
      ) : !error || units.length ? (
        <CghsUnitList
          key={listVersion}
          units={units}
          cities={cities}
          onEdit={(unit) => {
            setEditingUnit(unit);
            setMode("edit");
          }}
          onDelete={(unit) => {
            setDeleteUnit(unit);
            setDeleteError("");
          }}
        />
      ) : null}
      <AddCghsUnitForm
        isOpen={mode === "add"}
        onClose={closeEditor}
        onSaved={saved}
        cities={cities}
      />
      <EditCghsUnitModal
        isOpen={mode === "edit"}
        unit={editingUnit}
        onClose={closeEditor}
        onUpdate={saved}
        cities={cities}
      />
      <CghsDialog
        open={Boolean(deleteUnit)}
        stickyFooter
        closeDisabled={deleting}
        title="Delete this unit permanently?"
        description={deleteUnit?.name}
        onClose={() => {
          if (!deleting) setDeleteUnit(null);
        }}
        footer={
          <div className="flex justify-end gap-2 pb-1">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setDeleteUnit(null)}
              className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold"
            >
              Keep unit
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={remove}
              className="min-h-10 rounded-lg bg-rose-700 px-3 text-xs font-semibold text-white disabled:opacity-50"
            >
              {deleting ? "Deleting…" : "Delete permanently"}
            </button>
          </div>
        }
      >
        <p className="py-2 text-sm leading-6 text-slate-600">
          This removes the unit from the directory. This action cannot be
          undone.
        </p>
        {deleteError ? (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 p-3 text-xs text-rose-800"
          >
            {deleteError}
          </p>
        ) : null}
      </CghsDialog>
    </section>
  );
}
