import PropTypes from "prop-types";
import { FiPhone, FiMail, FiExternalLink, FiMapPin } from "react-icons/fi";
import CghsDialog from "./cghs/CghsDialog";
import { safeWebUrl, mapUrl, unitAddress } from "./cghs/cghsUtils";
function dateLabel(value) {
  const date = new Date(value);
  return value && Number.isFinite(+date)
    ? date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not listed";
}
function Phone({ value, source }) {
  const text = String(value || ""),
    link =
      /^[+()\d\s.-]+$/.test(text) &&
      text.replace(/\D/g, "").length >= 7 &&
      text.replace(/\D/g, "").length <= 15
        ? "tel:" + text.replace(/[^+\d]/g, "")
        : null;
  return (
    <p className="rounded-lg bg-slate-50 px-2.5 py-1 text-[13px]">
      <span className="block text-xs text-slate-500">{source}</span>
      {link ? (
        <a
          href={link}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-indigo-700"
        >
          <FiPhone aria-hidden="true" />
          {text}
        </a>
      ) : (
        <span className="block py-2">{text}</span>
      )}
    </p>
  );
}
Phone.propTypes = {
  value: PropTypes.string,
  source: PropTypes.string.isRequired,
};
export default function CghsUnitModal({ isOpen, unit, onClose }) {
  if (!unit) return null;
  const website =
      safeWebUrl(unit.contact?.website) || safeWebUrl(unit.googleData?.website),
    url = mapUrl(unit),
    address = unitAddress(unit),
    google = unit.googleData || {},
    contact = unit.contact || {};
  const rating = Number(google.rating),
    hasRating =
      google.rating != null &&
      Number.isFinite(rating) &&
      rating >= 0 &&
      rating <= 5;
  return (
    <CghsDialog
      open={isOpen}
      title={unit.name}
      description={[
        unit.type,
        unit.accreditation && unit.accreditation !== "Unknown"
          ? unit.accreditation
          : null,
      ]
        .filter(Boolean)
        .join(" · ")}
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-700 px-4 text-sm font-semibold text-white"
            >
              <FiMapPin aria-hidden="true" />
              Get directions
            </a>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-[13px] leading-5 text-slate-700">
        {address ? (
          <section className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
            <FiMapPin
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-indigo-600"
            />
            <div>
              <h3 className="text-xs font-semibold text-indigo-950">Address</h3>
              <p className="mt-1">{address}</p>
            </div>
          </section>
        ) : null}
        {contact.phone ||
        google.formattedPhoneNumber ||
        contact.email ||
        website ? (
          <section className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
            <h3 className="text-xs font-semibold text-slate-950 sm:col-span-2">
              Contact details
            </h3>
            {contact.phone ? (
              <Phone value={contact.phone} source="CGHS listing" />
            ) : null}
            {google.formattedPhoneNumber ? (
              <Phone
                value={google.formattedPhoneNumber}
                source="Google listing"
              />
            ) : null}
            {contact.email ? (
              <p>
                {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ? (
                  <a
                    href={"mailto:" + encodeURIComponent(contact.email)}
                    className="inline-flex min-h-11 max-w-full items-center gap-2 text-indigo-700"
                  >
                    <FiMail className="shrink-0" aria-hidden="true" />
                    <span>{contact.email}</span>
                  </a>
                ) : (
                  contact.email
                )}
              </p>
            ) : null}
            {website ? (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-indigo-700"
              >
                Visit website
                <FiExternalLink aria-hidden="true" />
              </a>
            ) : null}
          </section>
        ) : null}
        {unit.status ||
        unit.cghsCode ||
        unit.validity?.from ||
        unit.validity?.to ? (
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            {unit.cghsCode ? (
              <div>
                <dt className="text-xs text-slate-500">CGHS code</dt>
                <dd className="font-semibold">{unit.cghsCode}</dd>
              </div>
            ) : null}
            {unit.status ? (
              <div>
                <dt className="text-xs text-slate-500">Listed status</dt>
                <dd className="font-semibold">{unit.status}</dd>
              </div>
            ) : null}
            {unit.validity?.from || unit.validity?.to ? (
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Listed validity</dt>
                <dd>
                  {dateLabel(unit.validity.from)} to{" "}
                  {dateLabel(unit.validity.to)}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        {unit.empanelledFor?.length ? (
          <section>
            <h3 className="mb-2 text-xs font-semibold text-slate-950">
              Empanelled specialties
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {unit.empanelledFor.map((item, index) => (
                <li
                  key={index}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {hasRating ? (
          <section>
            <h3 className="font-semibold text-slate-950">Google listing</h3>
            <p className="mt-1">
              {rating} / 5
              {google.userRatingsTotal != null
                ? " · " + google.userRatingsTotal + " reviews"
                : ""}
            </p>
          </section>
        ) : null}
        {google.openingHours?.length ? (
          <section>
            <h3 className="mb-2 text-xs font-semibold text-slate-950">
              Listed opening hours
            </h3>
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {google.openingHours.map((line, index) => (
                <li
                  className="rounded-lg bg-slate-50 px-2.5 py-2 text-xs"
                  key={index}
                >
                  {line}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {unit.notes ? (
          <section>
            <h3 className="font-semibold text-slate-950">Notes</h3>
            <p className="mt-2 whitespace-pre-wrap rounded-xl bg-amber-50 p-3">
              {unit.notes}
            </p>
          </section>
        ) : null}
      </div>
    </CghsDialog>
  );
}
CghsUnitModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  unit: PropTypes.object,
  onClose: PropTypes.func.isRequired,
};
