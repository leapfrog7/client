import { useMemo } from "react";
import { Link } from "react-router-dom";
import { HomeLink } from "./homepage/HomeControls";
import {
  FaHospital,
  FaFilePdf,
  FaTasks,
  FaLock,
  FaRegArrowAltCircleRight,
} from "react-icons/fa";

const AccountActivationNotice = () => {
  const freeLinks = useMemo(
    () => [
      {
        to: "/pages/public/cghs-rates",
        title: "CGHS Rate Finder",
        desc: "Check package rates, entitlements and billing rules.",
        icon: <FaHospital className="text-blue-700" />,
      },
      {
        to: "/pages/public/cghs-units",
        title: "CGHS Units",
        desc: "Find CGHS units with city filter & directions.",
        icon: <FaHospital className="text-blue-700" />,
      },
      {
        to: "/pages/public/pdf-utility",
        title: "PDF Tools",
        desc: "Merge, split, rotate and basic PDF utilities.",
        icon: <FaFilePdf className="text-blue-700" />,
      },
      {
        to: "/pages/tools/task-tracker",
        title: "Task Tracker",
        desc: "Simple tracker for eOffice-style follow-ups.",
        icon: <FaTasks className="text-blue-700" />,
      },
    ],
    [],
  );

  return (
    <div className="mx-auto mt-8 w-full lg:w-11/12">
      <div className="bg-blue-100 border border-blue-200 shadow-md overflow-hidden">
        {/* Header */}
        <div className="p-6 md:px-8 md:py-7 bg-gradient-to-r from-blue-100 via-blue-50 to-blue-100">
          <div className="flex items-start gap-3">
            <div className="mt-1 text-blue-700">
              <FaLock className="text-xl" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl md:text-2xl font-bold text-blue-900">
                LDCE study access
              </h2>
              <p className="text-gray-700 mt-1 md:text-base">
                Your paid features are locked until activation. Meanwhile, you
                can continue using these{" "}
                <span className="font-semibold">free tools</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Body: 2-column on desktop */}
        <div className="p-4 md:px-8 md:py-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {/* Left: Activation */}
          <div className="bg-white/60 border border-blue-100 rounded-2xl p-5 md:p-6">
            <p className="mb-3 text-sm leading-6 text-gray-700">Compare plans, follow the payment instructions for your selected plan and check your activation status.</p>
            <HomeLink to="/subscribe" variant="primary">See Pricing and payment status</HomeLink>
          </div>

          {/* Right: Free tools */}
          <div className="bg-white/60 border border-blue-100 rounded-2xl p-3 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-gray-800 font-semibold">
                Try these free tools (no payment needed):
              </p>
              <span className="hidden md:inline-flex text-xs px-2 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                FREE
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1  gap-3">
              {freeLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex gap-3 rounded-xl border border-gray-200 bg-white p-3 hover:border-blue-300 hover:shadow-sm transition"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 shrink-0">
                    {item.icon}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900 group-hover:text-blue-800 truncate">
                        {item.title}
                      </p>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {item.desc}
                    </p>

                    <p className="mt-2 text-xs text-blue-700 inline-flex items-center gap-2">
                      Open <FaRegArrowAltCircleRight />
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            <p className="mt-4 text-[12px] text-gray-600">
              Use the plan comparison to see which study features are included.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountActivationNotice;
