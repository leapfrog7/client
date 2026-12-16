import { ADMIN_ACTION } from "../components/AdminUi";
import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  FaArchive,
  FaClipboardList,
  FaEye,
  FaPen,
  FaPlus,
  FaRocket,
} from "react-icons/fa";

import MockParticipantRecovery from "./MockParticipantRecovery";
import EmptyMockState from "../../../components/mocks/EmptyMockState";
import LoadingState from "../../../components/mocks/LoadingState";
import MockStatusBadge from "../../../components/mocks/MockStatusBadge";
import ConfirmActionModal from "../../../components/mocks/ConfirmActionModal";

import {
  archiveMockTest,
  getAdminMockTests,
  publishMockTest,
} from "./mockAdminApi";

import { formatDateTime, getStoredStatusLabel } from "./mockFormatters";

function AdminMockTestsPage() {
  const [mockTests, setMockTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: "",
    mockTest: null,
  });

  const stats = useMemo(() => {
    return {
      total: mockTests.length,
      draft: mockTests.filter((item) => item.status === "draft").length,
      published: mockTests.filter((item) => item.status === "published").length,
      active: mockTests.filter((item) => item.computedStatus === "active")
        .length,
      closed: mockTests.filter((item) => item.computedStatus === "closed")
        .length,
    };
  }, [mockTests]);

  async function loadMockTests() {
    try {
      setLoading(true);
      setError("");
      const response = await getAdminMockTests();
      setMockTests(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      setError(err.message || "Failed to load mock tests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMockTests();
  }, []);

  function openPublishConfirm(mockTest) {
    setConfirmState({
      open: true,
      type: "publish",
      mockTest,
    });
  }

  function openArchiveConfirm(mockTest) {
    setConfirmState({
      open: true,
      type: "archive",
      mockTest,
    });
  }

  function closeConfirm() {
    if (actionLoading) return;

    setConfirmState({
      open: false,
      type: "",
      mockTest: null,
    });
  }

  async function handleConfirmAction() {
    if (!confirmState.mockTest?._id) return;

    try {
      setActionLoading(true);
      setError("");

      if (confirmState.type === "publish") {
        await publishMockTest(confirmState.mockTest._id);
      }

      if (confirmState.type === "archive") {
        await archiveMockTest(confirmState.mockTest._id);
      }

      closeConfirm();
      await loadMockTests();
    } catch (err) {
      setError(err.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="space-y-5 min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between flex-wrap">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 !font-sans break-words text-left">
              Mock tests
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Prepare tests, manage questions and review attempts.
            </p>
          </div>

          <Link
            to="new"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            <FaPlus />
            Create mock
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Draft" value={stats.draft} />
          <StatCard label="Published" value={stats.published} />
          <StatCard label="Active" value={stats.active} />
          <StatCard label="Closed" value={stats.closed} />
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? <LoadingState message="Loading mock tests..." /> : null}

      {!loading && !mockTests.length ? (
        <EmptyMockState
          title="No mock tests created"
          message="Create your first LDCE SO/PS mock test and then add questions to it."
          action={
            <Link
              to="new"
              className="inline-flex items-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <FaPlus />
              Create mock
            </Link>
          }
        />
      ) : null}

      {!loading && mockTests.length ? (
        <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
          <div
            role="region"
            aria-label="Scrollable table"
            tabIndex={0}
            className="overflow-x-auto max-w-full min-w-0 overscroll-x-contain"
          >
            <table className="min-w-full divide-y divide-slate-200 text-sm block w-full md:table !text-xs md:!text-[13px]">
              <thead className="bg-slate-50 hidden md:table-header-group">
                <tr>
                  <Th>Mock Test</Th>
                  <Th>Window</Th>
                  <Th>Questions</Th>
                  <Th>Status</Th>
                  <Th>Readiness</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white block space-y-2 md:table-row-group md:space-y-0">
                {mockTests.map((mockTest) => (
                  <tr
                    key={mockTest._id}
                    className="hover:bg-slate-50 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left md:table-row md:rounded-none md:border-0 md:p-0"
                  >
                    <Td label="Mock Test" full>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {mockTest.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {mockTest.examName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Stored: {getStoredStatusLabel(mockTest.status)}
                        </p>
                      </div>
                    </Td>

                    <Td label="Window">
                      <div className="space-y-1 text-xs text-slate-600">
                        <p>
                          <span className="font-semibold">Start:</span>{" "}
                          {formatDateTime(mockTest.startAt)}
                        </p>
                        <p>
                          <span className="font-semibold">End:</span>{" "}
                          {formatDateTime(mockTest.endAt)}
                        </p>
                        <p>
                          {mockTest.durationMinutes} mins ·{" "}
                          {mockTest.totalQuestions} questions
                        </p>
                      </div>
                    </Td>

                    <Td label="Questions">
                      <div className="font-semibold text-slate-800">
                        {mockTest.activeQuestionCount || 0}/
                        {mockTest.totalQuestions || 40}
                      </div>
                    </Td>

                    <Td label="Status">
                      <MockStatusBadge status={mockTest.computedStatus} />
                    </Td>

                    <Td label="Readiness">
                      {mockTest.isReadyToPublish ? (
                        <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                          Ready
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                          Questions pending
                        </span>
                      )}
                    </Td>

                    <Td label="Actions" full align="right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <IconLink
                          to={`${mockTest._id}/questions`}
                          title="Questions"
                          icon={<FaClipboardList />}
                        />

                        <IconLink
                          to={`${mockTest._id}/attempts`}
                          title="Attempts"
                          icon={<FaEye />}
                        />

                        {mockTest.computedStatus !== "active" &&
                        mockTest.computedStatus !== "closed" ? (
                          <IconLink
                            to={`${mockTest._id}/edit`}
                            title="Edit"
                            icon={<FaPen />}
                          />
                        ) : null}

                        {mockTest.status === "draft" ? (
                          <button
                            type="button"
                            onClick={() => openPublishConfirm(mockTest)}
                            className={
                              ADMIN_ACTION +
                              " inline-flex items-center gap-1 rounded border border-teal-200 px-2.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                            }
                          >
                            <FaRocket />
                            Publish
                          </button>
                        ) : null}

                        {mockTest.status !== "archived" ? (
                          <button
                            type="button"
                            onClick={() => openArchiveConfirm(mockTest)}
                            className={
                              ADMIN_ACTION +
                              " inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            }
                          >
                            <FaArchive />
                            Archive
                          </button>
                        ) : null}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <MockParticipantRecovery />
      <ConfirmActionModal
        open={confirmState.open}
        title={
          confirmState.type === "publish"
            ? "Publish mock test"
            : "Archive mock test"
        }
        message={
          confirmState.type === "publish"
            ? `Publish "${confirmState.mockTest?.title}"? Opens ${formatDateTime(confirmState.mockTest?.startAt)}; closes ${formatDateTime(confirmState.mockTest?.endAt)} (36 hours). ${confirmState.mockTest?.activeQuestionCount}/${confirmState.mockTest?.totalQuestions} active questions; ${confirmState.mockTest?.durationMinutes} continuous minutes; +${confirmState.mockTest?.correctMarks}/-${confirmState.mockTest?.negativeMarks}; capacity ${confirmState.mockTest?.maxActiveAttempts || 40}. Score: ${confirmState.mockTest?.showScoreImmediately ? "after submission" : "after window closes"}. Leaderboard: ${confirmState.mockTest?.showLeaderboardAfterEnd ? "after window closes" : "disabled"}. Participation is free.`
            : `Archive "${confirmState.mockTest?.title}"? It will be hidden from normal listing.`
        }
        confirmLabel={confirmState.type === "publish" ? "Publish" : "Archive"}
        danger={confirmState.type === "archive"}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={closeConfirm}
      />
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="inline-flex min-w-0 items-center gap-1.5 text-[11px] leading-5">
      <span className="text-slate-500">{label}</span>
      <strong className="font-semibold text-slate-900">{value}</strong>
    </div>
  );
}

function Th({ children, align = "left" }) {
  return (
    <th
      className={[
        "whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500",
        align === "right" ? "text-right" : "text-left",
      ].join(" ")}
    >
      {children}
    </th>
  );
}

function Td({ children, align = "left", label, full }) {
  return (
    <td
      className={
        "block min-w-0 [overflow-wrap:anywhere] md:table-cell md:px-4 md:py-3 md:align-top " +
        (full ? "col-span-2 " : "") +
        (align === "right" ? "md:text-right" : "text-left")
      }
    >
      <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
        {label}
      </span>
      {children}
    </td>
  );
}

function IconLink({ to, title, icon }) {
  return (
    <Link
      to={to}
      title={title}
      className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
    >
      {icon}
      {title}
    </Link>
  );
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

Th.propTypes = {
  children: PropTypes.node.isRequired,
  align: PropTypes.oneOf(["left", "right"]),
};

Td.propTypes = {
  label: PropTypes.string,
  full: PropTypes.bool,
  children: PropTypes.node.isRequired,
  align: PropTypes.oneOf(["left", "right"]),
};

IconLink.propTypes = {
  to: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  icon: PropTypes.node.isRequired,
};

export default AdminMockTestsPage;
