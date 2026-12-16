import { notifySessionChanged } from "../auth/session";
import { useNavigate } from "react-router-dom";
import { PiSignOutLight } from "react-icons/pi";
import { jwtDecode } from "jwt-decode";
import PropTypes from "prop-types";

const SignOutButton = ({ verifyToken, showLabel = false, showAdminLink = true }) => {
  const navigate = useNavigate();

  let isAdmin = false;
  const token = localStorage.getItem("jwtToken");
  if (showAdminLink && token) {
    try {
      const decoded = jwtDecode(token);
      isAdmin = String(decoded?.userType || "").toLowerCase() === "admin"; // ✅ FIX
    } catch (err) {
      console.error("Error decoding token:", err);
    }
  }

  const handleSignOut = () => {
    localStorage.removeItem("jwtToken");
    notifySessionChanged();
    verifyToken?.();
    navigate("/", { replace: true });
  };

  return (
    <div
      className={showLabel ? "flex flex-wrap items-center gap-2" : "flex items-center gap-2"}
    >
      <button
        type="button"
        onClick={handleSignOut}
        className="
          inline-flex items-center justify-center gap-2
          min-h-11 px-3 rounded-xl
          border border-slate-200 bg-white text-slate-700
          hover:bg-slate-50 transition
          focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2
        "
        title="Sign out"
        aria-label="Sign out"
      >
        <PiSignOutLight className="shrink-0 text-xl" aria-hidden="true" />
        <span
          className={
            (showLabel ? "" : "hidden sm:inline ") + "text-sm font-semibold"
          }
        >
          Sign out
        </span>
      </button>
      {isAdmin && (
        <button
          type="button"
          onClick={() => navigate("/adminDashboard")}
          className="
            inline-flex items-center justify-center
            min-h-11 px-3 rounded-xl
            border border-purple-200 bg-purple-50 text-purple-800
            hover:bg-purple-100 transition
            focus:outline-none focus:ring-2 focus:ring-purple-300 focus:ring-offset-2
          "
          title="Admin dashboard"
          aria-label="Admin dashboard"
        >
          <span
            className={
              (showLabel ? "" : "hidden sm:inline ") + "text-sm font-semibold"
            }
          >
            {showLabel ? "Admin dashboard" : "Admin"}
          </span>
          {!showLabel && (
            <span aria-hidden="true" className="sm:hidden text-base">
              Admin
            </span>
          )}
        </button>
      )}
    </div>
  );
};

SignOutButton.propTypes = {
  verifyToken: PropTypes.func,
  showLabel: PropTypes.bool,
  showAdminLink: PropTypes.bool,
};

export default SignOutButton;
