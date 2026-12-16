import { ADMIN_ACTION } from "../components/AdminUi";
import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaEdit,
  FaEye,
  FaPlus,
  FaPowerOff,
  FaTrash,
} from "react-icons/fa";

import ConfirmActionModal from "../../../components/mocks/ConfirmActionModal";
import EmptyMockState from "../../../components/mocks/EmptyMockState";
import LoadingState from "../../../components/mocks/LoadingState";
import MockInfoCard from "../../../components/mocks/MockInfoCard";
import QuestionPreviewCard from "../../../components/mocks/QuestionPreviewCard";

import {
  deleteQuestion,
  getAdminMockTestById,
  getQuestionsByMockTest,
  toggleQuestionActive,
} from "./mockAdminApi";

function MockQuestionsPage() {
  const { mockTestId } = useParams();

  const [mockTest, setMockTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [meta, setMeta] = useState({
    activeQuestionCount: 0,
    requiredQuestionCount: 40,
    isReadyToPublish: false,
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewQuestion, setPreviewQuestion] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: "",
    question: null,
  });

  const groupedStats = useMemo(() => {
    const active = questions.filter((question) => question.isActive).length;
    const inactive = questions.length - active;

    return {
      total: questions.length,
      active,
      inactive,
    };
  }, [questions]);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [mockResponse, questionResponse] = await Promise.all([
        getAdminMockTestById(mockTestId),
        getQuestionsByMockTest(mockTestId),
      ]);

      setMockTest(mockResponse?.data || null);
      setQuestions(
        Array.isArray(questionResponse?.data) ? questionResponse.data : [],
      );
      setMeta({
        activeQuestionCount: Number(questionResponse?.activeQuestionCount || 0),
        requiredQuestionCount: Number(
          questionResponse?.requiredQuestionCount || 40,
        ),
        isReadyToPublish: Boolean(questionResponse?.isReadyToPublish),
      });
    } catch (err) {
      setError(err.message || "Failed to load questions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockTestId]);

  function openDeleteConfirm(question) {
    setConfirmState({
      open: true,
      type: "delete",
      question,
    });
  }

  function openToggleConfirm(question) {
    setConfirmState({
      open: true,
      type: "toggle",
      question,
    });
  }

  function closeConfirm() {
    if (actionLoading) return;

    setConfirmState({
      open: false,
      type: "",
      question: null,
    });
  }

  async function handleConfirmAction() {
    const questionId = confirmState.question?._id;

    if (!questionId) return;

    try {
      setActionLoading(true);
      setError("");

      if (confirmState.type === "delete") {
        await deleteQuestion(questionId);
      }

      if (confirmState.type === "toggle") {
        await toggleQuestionActive(questionId);
      }

      closeConfirm();
      await loadData();
    } catch (err) {
      setError(err.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <LoadingState message="Loading questions..." />;
  }

  return (
    <div className="space-y-5 min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between flex-wrap">
        <Link
          to="/adminDashboard/mocks"
          className="inline-flex w-fit items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FaArrowLeft />
          Back to Mock Tests
        </Link>

        <Link
          to={`/adminDashboard/mocks/${mockTestId}/questions/new`}
          className="inline-flex w-fit items-center justify-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <FaPlus />
          Add Question
        </Link>
      </div>

      <MockInfoCard mockTest={mockTest} />

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2">
        <StatCard label="Total Questions" value={groupedStats.total} />
        <StatCard label="Active" value={groupedStats.active} />
        <StatCard label="Inactive" value={groupedStats.inactive} />
        <StatCard
          label="Readiness"
          value={`${meta.activeQuestionCount}/${meta.requiredQuestionCount}`}
          tone={meta.isReadyToPublish ? "green" : "amber"}
        />
      </div>

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : null}

      {!questions.length ? (
        <EmptyMockState
          title="No questions added"
          message="Add questions before publishing this mock test."
          action={
            <Link
              to={`/adminDashboard/mocks/${mockTestId}/questions/new`}
              className="inline-flex items-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <FaPlus />
              Add Question
            </Link>
          }
        />
      ) : null}

      {questions.length ? (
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
                  <Th>#</Th>
                  <Th>Question</Th>
                  <Th>Topic</Th>
                  <Th>Status</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white block space-y-2 md:table-row-group md:space-y-0">
                {questions.map((question, index) => (
                  <tr
                    key={question._id}
                    className="hover:bg-slate-50 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left md:table-row md:rounded-none md:border-0 md:p-0"
                  >
                    <Td label="#" full>
                      {question.orderNo || index + 1}
                    </Td>

                    <Td label="Question">
                      <p className="max-w-2xl whitespace-normal text-sm font-semibold leading-6 text-slate-900">
                        {question.questionText}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Correct option:{" "}
                        <span className="font-semibold">
                          {String.fromCharCode(
                            65 + Number(question.correctOptionIndex || 0),
                          )}
                        </span>
                      </p>
                    </Td>

                    <Td label="Topic">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-700">
                          {question.subject || "-"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {question.topic || "-"}
                        </p>
                      </div>
                    </Td>

                    <Td label="Status">
                      {question.isActive ? (
                        <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                          Inactive
                        </span>
                      )}
                    </Td>

                    <Td label="Actions" full align="right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewQuestion(question)}
                          className={
                            ADMIN_ACTION +
                            " inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          }
                        >
                          <FaEye />
                          Preview
                        </button>

                        <Link
                          to={`/adminDashboard/mocks/${mockTestId}/questions/${question._id}/edit`}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <FaEdit />
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => openToggleConfirm(question)}
                          className={
                            ADMIN_ACTION +
                            " inline-flex items-center gap-1 rounded border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                          }
                        >
                          <FaPowerOff />
                          {question.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() => openDeleteConfirm(question)}
                          className={
                            ADMIN_ACTION +
                            " inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                          }
                        >
                          <FaTrash />
                          Delete
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {previewQuestion ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4 flex-wrap">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between gap-3 flex-wrap gap-2">
              <h3 className="text-lg font-semibold text-slate-900 !font-sans break-words">
                Question Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewQuestion(null)}
                className={
                  ADMIN_ACTION +
                  " rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                }
              >
                Close
              </button>
            </div>

            <QuestionPreviewCard question={previewQuestion} showAnswer />
          </div>
        </div>
      ) : null}

      <ConfirmActionModal
        open={confirmState.open}
        title={
          confirmState.type === "delete"
            ? "Delete question"
            : confirmState.question?.isActive
              ? "Deactivate question"
              : "Activate question"
        }
        message={
          confirmState.type === "delete"
            ? "Delete this question permanently?"
            : confirmState.question?.isActive
              ? "Deactivate this question? It will not count towards active question readiness."
              : "Activate this question? It will count towards mock test readiness."
        }
        confirmLabel={
          confirmState.type === "delete"
            ? "Delete"
            : confirmState.question?.isActive
              ? "Deactivate"
              : "Activate"
        }
        danger={confirmState.type === "delete"}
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

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  tone: PropTypes.oneOf(["gray", "green", "amber"]),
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

export default MockQuestionsPage;
