import { ADMIN_ACTION } from "./components/AdminUi";
import Pagination from "./Pagination";
import { AdminFeedbackContext, AdminNotice } from "./components/AdminUi";
import { SERVER_ORIGIN } from "../../util/serverConfig.js";
import { useEffect, useState } from "react";
import axios from "axios";

const BASE_URL = SERVER_ORIGIN + "/api/v1";
// const BASE_URL = "http://localhost:5000/api/v1";
const ITEMS_PER_PAGE = 10;

const GeneralFeedbackManagement = () => {
  const [feedback, setFeedback] = useState(null);

  const [view, setView] = useState("list"); // 'list' or 'summary'
  const [summaryData, setSummaryData] = useState([]);

  const [feedbacks, setFeedbacks] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = async () => {
    setFeedback(null);

    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/generalFeedback`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("jwtToken")}`,
        },
      });
      setFeedbacks(res.data.feedbacks || []);
    } catch (err) {
      console.error("Error fetching general feedback:", err);
      setFeedback({
        tone: "error",
        message: "Could not load general feedback.",
        retry: true,
      });
    }
    setLoading(false);
  };

  const fetchSummary = async () => {
    setFeedback(null);

    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/generalFeedback/summary`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("jwtToken")}`,
        },
      });
      setSummaryData(res.data.summary || []);
    } catch (err) {
      console.error("Error fetching feedback summary:", err);
      setFeedback({
        tone: "error",
        message: "Could not load feedback summary.",
        retry: true,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleDelete = async (id) => {
    setFeedback(null);

    if (!window.confirm("Are you sure you want to delete this feedback?"))
      return;

    try {
      const res = await axios.delete(`${BASE_URL}/generalFeedback/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("jwtToken")}`,
        },
      });
      if (res.data.success) {
        setFeedback({ tone: "success", message: "✅ Feedback deleted" });
        fetchFeedback();
      } else {
        setFeedback({ tone: "error", message: "❌ Failed to delete" });
      }
    } catch (err) {
      setFeedback({ tone: "error", message: "Error deleting feedback." });
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(feedbacks.length / ITEMS_PER_PAGE);
  useEffect(() => {
    setCurrentPage((p) => Math.max(1, Math.min(p, totalPages)));
  }, [totalPages]);
  const paginated = feedbacks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <AdminFeedbackContext.Provider value={feedback}>
      <div className="rounded-lg shadow-sm min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <AdminNotice
          notice={feedback}
          onDismiss={() => setFeedback(null)}
          onRetry={
            feedback?.retry
              ? () => (view === "summary" ? fetchSummary() : fetchFeedback())
              : undefined
          }
        />

        <h2 className="text-lg font-bold mb-4 text-slate-800 !font-sans break-words !text-base sm:!text-lg text-slate-900 text-left">
          General Feedback
        </h2>

        <div className="flex gap-4 mb-4 flex-wrap">
          <button
            type="button"
            className={[
              `px-4 py-2 rounded ${
                view === "list"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`,
              ADMIN_ACTION,
              "",
            ].join(" ")}
            onClick={() => setView("list")}
          >
            🔄 Feedback List
          </button>
          <button
            type="button"
            className={[
              `px-4 py-2 rounded ${
                view === "summary"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`,
              ADMIN_ACTION,
              "",
            ].join(" ")}
            onClick={() => {
              setView("summary");
              if (summaryData.length === 0) fetchSummary();
            }}
          >
            📊 Summary by Page
          </button>
        </div>

        {loading ? (
          <div>Loading...</div>
        ) : view === "list" ? (
          feedbacks.length === 0 ? (
            <div className="text-slate-500">No general feedback available.</div>
          ) : (
            <>
              {/* ✅ List Table + Pagination */}
              <div
                role="region"
                aria-label="Scrollable table"
                tabIndex={0}
                className="overflow-x-auto max-w-full min-w-0 overscroll-x-contain"
              >
                <table className="min-w-full border-collapse border border-slate-300 text-sm text-center block w-full md:table !text-xs md:!text-[13px]">
                  <thead className="bg-blue-50 text-slate-700 hidden md:table-header-group">
                    <tr>
                      <th className="border px-4 py-2">Page</th>
                      <th className="border px-4 py-2">Category</th>
                      <th className="border px-4 py-2">Message</th>
                      <th className="border px-4 py-2">User</th>
                      <th className="border px-4 py-2">Date</th>
                      <th className="border px-4 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="block space-y-2 md:table-row-group md:space-y-0">
                    {paginated.map((fb) => (
                      <tr
                        key={fb.id}
                        className="hover:bg-slate-50 grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl border border-slate-200 bg-white p-3 text-left md:table-row md:rounded-none md:border-0 md:p-0"
                      >
                        <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 col-span-2 !w-auto">
                          <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                            Page
                          </span>
                          {fb.page}
                        </td>
                        <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                          <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                            Category
                          </span>
                          {fb.category}
                        </td>
                        <td className="border px-4 py-2 text-left block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                          <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                            Message
                          </span>
                          {fb.message}
                        </td>
                        <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                          <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                            User
                          </span>
                          <div className="font-semibold">
                            {fb.userName || "Anonymous"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {fb.userEmail || "—"}
                          </div>
                        </td>
                        <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                          <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                            Date
                          </span>
                          {new Date(fb.createdAt).toLocaleString()}
                        </td>
                        <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 col-span-2 !w-auto">
                          <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                            Actions
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDelete(fb.id)}
                            className={
                              ADMIN_ACTION + " text-red-600 hover:text-red-800"
                            }
                          >
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <Pagination
                entriesPerPage={ITEMS_PER_PAGE}
                totalEntries={feedbacks.length}
                paginate={setCurrentPage}
                currentPage={currentPage}
              />
            </>
          )
        ) : (
          // ✅ Summary Table View
          <div
            role="region"
            aria-label="Scrollable table"
            tabIndex={0}
            className="overflow-x-auto max-w-full min-w-0 overscroll-x-contain"
          >
            <table className="min-w-full border-collapse border border-slate-300 text-sm text-center block w-full md:table !text-xs md:!text-[13px]">
              <thead className="bg-blue-50 text-slate-700 hidden md:table-header-group">
                <tr>
                  <th className="border px-4 py-2">Page</th>
                  <th className="border px-4 py-2">Total</th>
                  <th className="border px-4 py-2">Praise</th>
                  <th className="border px-4 py-2">Suggestions</th>
                  <th className="border px-4 py-2">Complaints</th>
                  <th className="border px-4 py-2">Latest Feedback</th>
                </tr>
              </thead>
              <tbody className="block space-y-2 md:table-row-group md:space-y-0">
                {summaryData.map((item) => {
                  const counts = Object.fromEntries(
                    item.categories.map((c) => [c.category, c.count]),
                  );
                  return (
                    <tr
                      key={item.page}
                      className="hover:bg-slate-50 grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl border border-slate-200 bg-white p-3 text-left md:table-row md:rounded-none md:border-0 md:p-0"
                    >
                      <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 col-span-2 !w-auto">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                          Page
                        </span>
                        {item.page}
                      </td>
                      <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                          Total
                        </span>
                        {item.total}
                      </td>
                      <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                          Praise
                        </span>
                        {counts["Praise"] || 0}
                      </td>
                      <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                          Suggestions
                        </span>
                        {counts["Suggestion"] || 0}
                      </td>
                      <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                          Complaints
                        </span>
                        {counts["Complaint"] || 0}
                      </td>
                      <td className="border px-4 py-2 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 col-span-2 !w-auto">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                          Latest Feedback
                        </span>
                        {new Date(item.latestDate).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminFeedbackContext.Provider>
  );
};

export default GeneralFeedbackManagement;
