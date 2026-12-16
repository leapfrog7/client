import { useEffect, useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import {
  FiChevronDown,
  FiMapPin,
  FiInfo,
  FiExternalLink,
} from "react-icons/fi";
import { currentToken } from "../../../auth/session";
import CghsDialog from "../../../components/Tools/cghs/CghsDialog";
import { safeWebUrl } from "../../../components/Tools/cghs/cghsUtils";
import {
  ACCREDITATIONS,
  STATUSES,
  FIELD_CLASS,
  SELECT_CLASS,
  UNIT_API,
  draftFromUnit,
  payloadFromDraft,
  apiMessage,
  regionalCity,
} from "./cghsAdminUtils";
export default function CghsUnitEditor({
  open,
  unit,
  onClose,
  onSaved,
  cities,
}) {
  const [draft, setDraft] = useState(() => draftFromUnit(unit)),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [discard, setDiscard] = useState(false),
    [preview, setPreview] = useState(null),
    [googlePatch, setGooglePatch] = useState(null),
    [refreshing, setRefreshing] = useState(false),
    [previewError, setPreviewError] = useState("");
  const id = useId(),
    formId = id + "-form",
    baseline = useRef(JSON.stringify(draftFromUnit(unit))),
    request = useRef(null),
    savingRef = useRef(false),
    keepRef = useRef(null),
    errorRef = useRef(null);
  useEffect(() => {
    if (open) {
      const next = draftFromUnit(unit);
      setDraft(next);
      baseline.current = JSON.stringify(next);
      setSaving(false);
      savingRef.current = false;
      setError("");
      setDiscard(false);
      setPreview(null);
      setGooglePatch(null);
      setPreviewError("");
      setRefreshing(false);
    }
    return () => request.current?.abort();
  }, [open, unit]);
  useEffect(() => {
    if (discard) keepRef.current?.focus();
  }, [discard]);
  useEffect(() => {
    if (error) {
      errorRef.current?.focus();
      errorRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [error]);
  const cityRequired =
    !unit || Boolean(String(unit.address?.city || "").trim());
  const dirty =
    JSON.stringify(draft) !== baseline.current || Boolean(googlePatch);
  function close() {
    if (savingRef.current) return;
    if (dirty) setDiscard(true);
    else onClose();
  }
  function change(event) {
    const { name, value } = event.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
    setError("");
  }
  async function save(event) {
    event.preventDefault();
    if (savingRef.current) return;
    setError("");
    if (!draft.name.trim() || (cityRequired && !draft.city.trim())) {
      setError("Enter a centre name and choose a city.");
      return;
    }
    if (
      draft.from &&
      draft.to &&
      draft.from > draft.to &&
      (!unit ||
        draft.from !== draftFromUnit(unit).from ||
        draft.to !== draftFromUnit(unit).to)
    ) {
      setError("Validity end date must be on or after its start date.");
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const token = currentToken();
      const config = {
        headers: { Authorization: "Bearer " + token },
        timeout: 20000,
      };
      const payload = payloadFromDraft(draft, unit, googlePatch);
      const response = unit
        ? await axios.put(UNIT_API + "/" + unit._id, payload, config)
        : await axios.post(UNIT_API + "/addCghsUnit", payload, config);
      baseline.current = JSON.stringify(draft);
      await onSaved(response.data, Boolean(unit));
    } catch (err) {
      setError(
        apiMessage(
          err,
          err.response
            ? "The unit could not be saved. Your entries are still here."
            : "The save could not be confirmed. Check the directory before retrying to avoid duplicates.",
        ),
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }
  async function refreshGoogle() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setRefreshing(true);
    setPreviewError("");
    setPreview(null);
    try {
      const response = await axios.get(
        UNIT_API + "/" + unit._id + "/fetchGoogleData",
        {
          headers: { Authorization: "Bearer " + currentToken() },
          signal: controller.signal,
          timeout: 15000,
        },
      );
      if (controller.signal.aborted) return;
      const data = response.data;
      if (
        !data ||
        (!data.googleData && !data.googleMapsUrl && !data.geoLocation)
      )
        throw new Error("No map details were returned.");
      setPreview(data);
    } catch (err) {
      if (!controller.signal.aborted)
        setPreviewError(
          apiMessage(
            err,
            "Map details are unavailable. You can still save the unit manually.",
          ),
        );
    } finally {
      if (!controller.signal.aborted) setRefreshing(false);
    }
  }
  function applyGoogle() {
    const patch = {};
    if (preview.googleData)
      patch.googleData = {
        ...unit?.googleData,
        ...googlePatch?.googleData,
        ...preview.googleData,
      };
    const url = safeWebUrl(preview.googleMapsUrl);
    if (url) patch.googleMapsUrl = url;
    const coords = preview.geoLocation?.coordinates;
    if (
      Array.isArray(coords) &&
      coords.length === 2 &&
      coords.every(Number.isFinite) &&
      Math.abs(coords[0]) <= 180 &&
      Math.abs(coords[1]) <= 90
    )
      patch.geoLocation = preview.geoLocation;
    setGooglePatch((prev) => ({ ...prev, ...patch }));
    setPreview(null);
  }
  function field(name, label, extra = {}) {
    const { options, rows, ...attributes } = extra,
      control = {
        id: id + "-" + name,
        "aria-label": label,
        name,
        value: draft[name],
        onChange: change,
        disabled: saving,
        className: options ? SELECT_CLASS : FIELD_CLASS,
        ...attributes,
      };
    return (
      <label htmlFor={control.id} className="block min-w-0">
        <span className="mb-1 block text-[11px] font-semibold text-slate-600">
          {label}
          {attributes.required ? (
            <span aria-hidden="true" className="ml-0.5 text-indigo-600">
              *
            </span>
          ) : null}
        </span>
        {options ? (
          <select {...control}>
            {options.map((option) => (
              <option
                key={typeof option === "string" ? option : option.value}
                value={typeof option === "string" ? option : option.value}
              >
                {typeof option === "string" ? option : option.label}
              </option>
            ))}
          </select>
        ) : rows ? (
          <textarea {...control} rows={rows} />
        ) : (
          <input type="text" {...control} />
        )}
      </label>
    );
  }
  const choices = [
    { value: "", label: "Choose a city" },
    ...cities.map((city) => ({ value: city, label: city })),
  ];
  if (draft.city && !cities.includes(draft.city))
    choices.push({
      value: draft.city,
      label: draft.city + " (existing value)",
    });
  const maps = safeWebUrl(
    googlePatch?.googleMapsUrl ||
      unit?.googleMapsUrl ||
      unit?.googleData?.mapsUrl,
  );
  return (
    <CghsDialog
      open={open}
      stickyFooter
      closeDisabled={saving}
      title={
        discard ? "Discard unsaved changes?" : unit ? "Edit unit" : "Add unit"
      }
      description={
        discard
          ? "Your changes have not been saved."
          : unit
            ? unit.name
            : "Add an empanelled hospital or diagnostic centre."
      }
      onClose={discard ? () => setDiscard(false) : close}
      footer={
        discard ? (
          <div className="flex flex-wrap justify-end gap-2 pb-1">
            <button
              type="button"
              ref={keepRef}
              onClick={() => setDiscard(false)}
              className="min-h-10 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold"
            >
              Keep editing
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white"
            >
              Discard changes
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <p className="text-[11px] text-slate-500">
              {saving
                ? "Saving changes…"
                : dirty
                  ? "Unsaved changes"
                  : "* Required fields"}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={close}
                className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form={formId}
                disabled={saving}
                className="min-h-10 rounded-lg bg-indigo-700 px-4 text-xs font-semibold text-white disabled:opacity-50"
              >
                {saving
                  ? "Saving…"
                  : unit
                    ? "Save changes"
                    : "Add to directory"}
              </button>
            </div>
          </div>
        )
      }
    >
      {discard ? (
        <p className="py-4 text-sm leading-6 text-slate-600">
          Discard the edits to this unit and return to the directory?
        </p>
      ) : (
        <form id={formId} onSubmit={save} className="space-y-5 pb-2">
          {!unit ? (
            <p className="flex items-start gap-2 rounded-lg bg-indigo-50 p-2.5 text-xs leading-5 text-indigo-900">
              <FiInfo aria-hidden="true" className="mt-1 shrink-0" />
              Adding a unit makes it visible in the public directory. Check its
              details before saving.
            </p>
          ) : null}
          {error ? (
            <p
              ref={errorRef}
              tabIndex={-1}
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-800"
            >
              {error}
            </p>
          ) : null}
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-slate-950">
              Centre details
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {field("name", "Centre name", {
                  required: true,
                  autoComplete: "organization",
                })}
              </div>
              {field("type", "Centre type", { options: ["Hospital", "Lab"] })}
              {field("accreditation", "Accreditation", {
                options: ACCREDITATIONS,
              })}
              {field("cghsCode", "CGHS code")}
            </div>
          </fieldset>
          <fieldset className="border-t border-slate-100 pt-4">
            <legend className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-950">
              <FiMapPin aria-hidden="true" size={14} />
              Location
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {field("line1", "Address line 1", {
                  autoComplete: "address-line1",
                })}
              </div>
              <div className="sm:col-span-2">
                {field("line2", "Area / address line 2", {
                  autoComplete: "address-line2",
                })}
              </div>
              {field("city", "City", {
                required: cityRequired,
                options: choices,
              })}
              {field("state", "State / territory", {
                autoComplete: "address-level1",
              })}
              {field("pincode", "PIN code", {
                inputMode: "numeric",
                autoComplete: "postal-code",
              })}
            </div>
            {regionalCity(draft.city) ? (
              <p className="mt-2 text-xs leading-5 text-amber-800">
                This is a regional label. Choose the specific city when known;
                the existing value will be preserved until you change it.
              </p>
            ) : null}
          </fieldset>
          <fieldset className="border-t border-slate-100 pt-4">
            <legend className="mb-2 text-sm font-semibold text-slate-950">
              Empanelment
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {field("specialties", "Services / specialties", {
                  rows: 3,
                  placeholder: "One service per line",
                })}
                <p className="mt-1 text-[11px] text-slate-500">
                  One service per line. Commas within a service name are kept.
                </p>
              </div>
              {field("status", "Empanelment status", { options: STATUSES })}
              <div className="self-end text-[11px] leading-5 text-slate-500">
                Status describes empanelment; it does not hide the public
                listing.
              </div>
              {field("from", "Valid from", { type: "date" })}
              {field("to", "Valid until", { type: "date" })}
            </div>
          </fieldset>
          <details className="group rounded-xl border border-slate-200">
            <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between px-3 text-xs font-semibold text-slate-700 [&::-webkit-details-marker]:hidden">
              Contact & notes
              <FiChevronDown
                aria-hidden="true"
                className="group-open:rotate-180"
              />
            </summary>
            <div className="grid gap-3 border-t border-slate-100 p-3 sm:grid-cols-2">
              {field("phone", "Phone", { type: "tel", autoComplete: "tel" })}
              {field("email", "Email", {
                inputMode: "email",
                autoComplete: "email",
              })}
              <div className="sm:col-span-2">{field("website", "Website")}</div>
              <div className="sm:col-span-2">
                {field("notes", "Directory notes", { rows: 3 })}
                <p className="mt-1 text-[11px] leading-5 text-slate-500">
                  Stored with the public directory record. Do not include
                  private information.
                </p>
              </div>
            </div>
          </details>
          {unit ? (
            <details className="group rounded-xl border border-slate-200">
              <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between px-3 text-xs font-semibold text-slate-700 [&::-webkit-details-marker]:hidden">
                Maps & Google details
                <FiChevronDown
                  aria-hidden="true"
                  className="group-open:rotate-180"
                />
              </summary>
              <div className="space-y-3 border-t border-slate-100 p-3">
                <p className="text-xs leading-5 text-slate-500">
                  Preview map details, check the match, then apply them to this
                  form. Changes are saved only with Save changes.
                </p>
                {maps ? (
                  <a
                    href={maps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-indigo-700"
                  >
                    Open current map
                    <FiExternalLink aria-hidden="true" />
                  </a>
                ) : (
                  <p className="text-xs text-slate-500">
                    No map link recorded.
                  </p>
                )}
                <div>
                  <button
                    type="button"
                    disabled={refreshing || saving}
                    onClick={refreshGoogle}
                    className="min-h-9 rounded-lg border border-indigo-200 px-3 text-xs font-semibold text-indigo-700 disabled:opacity-50"
                  >
                    {refreshing
                      ? "Loading map details…"
                      : "Preview Google details"}
                  </button>
                </div>
                {previewError ? (
                  <p role="alert" className="text-xs leading-5 text-amber-800">
                    {previewError}
                  </p>
                ) : null}
                {preview ? (
                  <div className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                    <p className="font-semibold text-slate-900">
                      Preview — not saved
                    </p>
                    {preview.googleData?.formattedPhoneNumber ? (
                      <p>{preview.googleData.formattedPhoneNumber}</p>
                    ) : null}
                    {safeWebUrl(preview.googleMapsUrl) ? (
                      <a
                        href={safeWebUrl(preview.googleMapsUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-8 items-center gap-1 text-indigo-700"
                      >
                        Check preview map
                        <FiExternalLink aria-hidden="true" />
                      </a>
                    ) : null}
                    <div>
                      <button
                        type="button"
                        onClick={applyGoogle}
                        disabled={saving}
                        className="mt-2 min-h-9 rounded-lg bg-indigo-700 px-3 font-semibold text-white"
                      >
                        Use preview in form
                      </button>
                    </div>
                  </div>
                ) : null}
                {googlePatch ? (
                  <p role="status" className="text-xs text-indigo-700">
                    Map details applied to this form. Save changes to keep them.
                  </p>
                ) : null}
              </div>
            </details>
          ) : null}
        </form>
      )}
    </CghsDialog>
  );
}
CghsUnitEditor.propTypes = {
  open: PropTypes.bool.isRequired,
  unit: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
  cities: PropTypes.arrayOf(PropTypes.string).isRequired,
};
