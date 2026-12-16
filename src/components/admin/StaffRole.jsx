import PropTypes from "prop-types";
import { FiShield } from "react-icons/fi";
import { ADMIN_FIELD } from "../../pages/Admin/components/AdminUi";
import { primary } from "./memberDisplay";

export default function StaffRole({ user, save }) {
  if (!user.canManageRole) return null;
  const promote = user.userType !== "Admin";
  const label = promote ? "Make Admin" : "Remove Admin role";
  return <details className="rounded-xl bg-amber-50 px-4 md:col-span-2">
    <summary className="cursor-pointer py-4 font-semibold text-us27-brand"><FiShield className="mr-2 inline" aria-hidden />{label}</summary>
    <form className="space-y-3 pb-4" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      event.currentTarget.reset();
      save("/role",{ role:promote ? "Admin" : "ordinary", confirm:user._id, version:user.version,
        reason:fields.get("reason"), password:fields.get("password") });
    }}>
      <p>{promote ? "Admins can manage learners, access, payments, refunds and site content. Only the Super Admin can change staff roles."
        : "This removes staff permissions. Any remaining study access follows the original dates."} Existing sessions will end. Past records stay unchanged.</p>
      <label className="block">Reason<input className={ADMIN_FIELD} name="reason" required minLength={5} maxLength={200} /></label>
      <label className="block">Your Super Admin password<input className={ADMIN_FIELD} name="password" type="password" autoComplete="current-password" maxLength={256} required /></label>
      <label className="flex items-center gap-2"><input type="checkbox" required />Confirm this change for {user.name} · {user.mobile}</label>
      <button className={primary} type="submit">{label}</button>
    </form>
  </details>;
}
StaffRole.propTypes = {user:PropTypes.object.isRequired,save:PropTypes.func.isRequired};
