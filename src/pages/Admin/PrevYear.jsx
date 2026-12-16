import { ADMIN_SELECT, ADMIN_INPUT, ADMIN_ACTION } from "./components/AdminUi";
import Pagination from "./Pagination";
import { AdminDialog } from "./components/AdminUi";
import { AdminFeedbackContext, AdminNotice } from "./components/AdminUi";
import PYQYearVisibility from "./PYQYearVisibility";
import { SERVER_ORIGIN } from "../../util/serverConfig.js";
// export default AddQuestionForm;
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const TOPIC_OPTIONS = {
  "Paper I": [
    "Constitution",
    "AoBR",
    "RTI Act",
    "Parliamentary Procedure",
    "Current Affairs",
    "General Studies",
    "Economy",
    "Govt Schemes",
  ],
  "Paper II": [
    "FR-SR",
    "Leave Rules",
    "Pension Rules",
    "CCA Rules",
    "Conduct Rules",
    "LTC Rules",
    "Office Procedure (CSMOP)",
    "Travelling Allowance",
    "GFR",
    "NPS",
    "DFPR",
    "Misc. Allowances",
    "Parliamentary Procedure",
    "Others",
  ],
};

const AddQuestionForm = () => {
  const [feedback, setFeedback] = useState(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [year, setYear] = useState("2023");
  const [availableYears, setAvailableYears] = useState([
    "2015",
    "2016-17",
    "2018",
    "2019-20",
    "2021-22",
    "2023",
    "2024",
    "2025",
  ]);
  const [paperType, setPaperType] = useState("Paper I");

  // listing & filters
  const [questions, setQuestions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showOnlyUncategorized, setShowOnlyUncategorized] = useState(false);

  // add/edit (top form)
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [explanation, setExplanation] = useState("");
  const [topicCategory, setTopicCategory] = useState("");

  // inline categorize (per-row)
  const [categorizingId, setCategorizingId] = useState(null);
  const [categorizeValue, setCategorizeValue] = useState("");
  const [categorizeSaving, setCategorizeSaving] = useState(false);

  // misc
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const request = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [questionsPerPage] = useState(10);

  const token = localStorage.getItem("jwtToken");
  // const BASE_URL = "http://localhost:5000/api/v1/";
  const BASE_URL = SERVER_ORIGIN + "/api/v1/";

  // auth + fetch on inputs
  useEffect(() => {
    if (token) {
      const decoded = jwtDecode(token);
      setIsAdmin(decoded.userType === "Admin");
    } else setIsAdmin(false);
  }, [token]);

  const fetchQuestions = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setFeedback(null);
    try {
      const response = await axios.get(
        BASE_URL + "prevYearManagement/questions/" + year + "/" + paperType,
        {
          headers: { Authorization: "Bearer " + token },
          signal: controller.signal,
        },
      );
      if (!controller.signal.aborted)
        setQuestions(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      if (!controller.signal.aborted)
        setFeedback({
          tone: "error",
          message: "Questions could not be loaded. Please retry.",
          retry: true,
        });
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [BASE_URL, token, year, paperType]);
  useEffect(() => {
    if (isAdmin) fetchQuestions();
    return () => request.current?.abort();
  }, [fetchQuestions, isAdmin]);
  const filteredQuestions = useMemo(
    () =>
      questions.filter(
        (q) =>
          (!searchTerm ||
            String(q.questionText || "")
              .toLowerCase()
              .includes(searchTerm.toLowerCase())) &&
          (!showOnlyUncategorized || !q.topicCategory),
      ),
    [questions, searchTerm, showOnlyUncategorized],
  );

  const handleOptionChange = (i, val) => {
    const next = [...options];
    next[i] = val;
    setOptions(next);
  };

  const resetForm = () => {
    setEditingQuestionId(null);
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer("");
    setExplanation("");
    setTopicCategory("");
  };

  const handleSubmit = async (e) => {
    setFeedback(null);

    e.preventDefault();
    if (saving) return;
    if (!options.includes(correctAnswer)) {
      setFeedback({
        tone: "error",
        message: "The correct answer must match one of the options.",
      });
      return;
    }
    setSaving(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      if (editingQuestionId) {
        await axios.put(
          `${BASE_URL}prevYearManagement/question/${editingQuestionId}`,
          { questionText, options, correctAnswer, explanation, topicCategory },
          config,
        );
        setFeedback({
          tone: "success",
          message: "Question updated successfully!",
        });
      } else {
        await axios.post(
          `${BASE_URL}prevYearManagement/add-question/${year}/${paperType}`,
          { questionText, options, correctAnswer, explanation, topicCategory },
          config,
        );
        setFeedback({
          tone: "success",
          message: "Question added successfully!",
        });
      }
      resetForm();
      setEditorOpen(false);
      fetchQuestions();
    } catch (err) {
      console.error("Error saving question:", err);
      setFeedback({
        tone: "error",
        message: "Could not saving question.",
        retry: false,
      });
      setFeedback({ tone: "error", message: "Error saving question" });
    }
    setSaving(false);
  };

  const handleEdit = (q) => {
    setEditingQuestionId(q._id);
    setQuestionText(q.questionText || "");
    setOptions(q.options?.length ? q.options : ["", "", "", ""]);
    setCorrectAnswer(q.correctAnswer || "");
    setExplanation(q.explanation || "");
    setTopicCategory(q.topicCategory || "");
    setEditorOpen(true);
  };

  const handleDelete = async (id) => {
    setFeedback(null);

    if (!window.confirm("Are you sure you want to delete this question?"))
      return;
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(
        `${BASE_URL}prevYearManagement/question/${id}`,
        config,
      );
      setFeedback({
        tone: "success",
        message: "Question deleted successfully!",
      });
      fetchQuestions();
    } catch (err) {
      console.error("Error deleting question:", err);
      setFeedback({
        tone: "error",
        message: "Could not delete question.",
        retry: false,
      });
      setFeedback({ tone: "error", message: "Error deleting question" });
    }
    setLoading(false);
  };

  // --- Inline categorize ---
  const startCategorize = (q) => {
    setCategorizingId(q._id);
    setCategorizeValue(q.topicCategory || "");
  };

  const cancelCategorize = () => {
    setCategorizingId(null);
    setCategorizeValue("");
  };

  const saveCategorize = async () => {
    setFeedback(null);

    if (!categorizingId) return;
    setCategorizeSaving(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(
        `${BASE_URL}prevYearManagement/question/${categorizingId}`,
        { topicCategory: categorizeValue },
        config,
      );
      // Optimistic UI update
      setQuestions((prev) =>
        prev.map((q) =>
          q._id === categorizingId
            ? { ...q, topicCategory: categorizeValue }
            : q,
        ),
      );
      cancelCategorize();
    } catch (err) {
      console.error("Error updating topic:", err);
      setFeedback({
        tone: "error",
        message: "Could not update topic.",
        retry: false,
      });
      setFeedback({ tone: "error", message: "Failed to update topic" });
    }
    setCategorizeSaving(false);
  };

  // pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / questionsPerPage),
  );
  useEffect(() => {
    setCurrentPage((p) => Math.max(1, Math.min(p, totalPages)));
  }, [totalPages]);
  const indexOfLast = currentPage * questionsPerPage;
  const indexOfFirst = indexOfLast - questionsPerPage;
  const currentQuestions = filteredQuestions.slice(indexOfFirst, indexOfLast);

  if (!isAdmin) {
    return (
      <div className="p-8 mx-auto flex flex-col text-center gap-4 flex-wrap">
        <span className="text-xl bg-red-100 text-red-800 py-6 px-4 rounded">
          Unauthorized Access
        </span>
        <a href="/" className="text-blue-500 text-xl underline">
          Go Home
        </a>
      </div>
    );
  }

  return (
    <AdminFeedbackContext.Provider value={feedback}>
      <div className="max-w-6xl mx-auto min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <AdminNotice
          notice={feedback}
          onDismiss={() => setFeedback(null)}
          onRetry={feedback?.retry ? fetchQuestions : undefined}
        />

        {/* Header controls */}
        <div className="bg-white shadow rounded-lg p-3 sm:p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="pyq-admin-year"
                className="block mb-1 font-medium"
              >
                Year
              </label>
              <select
                id="pyq-admin-year"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setCurrentPage(1);
                }}
                className={ADMIN_SELECT + " w-full p-2 border rounded"}
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 font-medium">Paper Type</label>
              <select
                aria-label="Paper Type"
                value={paperType}
                onChange={(e) => {
                  setPaperType(e.target.value);
                  setCurrentPage(1);
                }}
                className={ADMIN_SELECT + " w-full p-2 border rounded"}
              >
                <option value="Paper I">Paper I</option>
                <option value="Paper II">Paper II</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 font-medium">Search</label>
              <input
                aria-label="Search"
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className={ADMIN_INPUT + " w-full p-2 border rounded"}
                placeholder="Search questions..."
              />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 flex-wrap">
            <label className="flex items-center gap-2 text-sm">
              <input
                className="h-4 w-4 accent-indigo-600"
                type="checkbox"
                checked={showOnlyUncategorized}
                onChange={(e) => {
                  setShowOnlyUncategorized(e.target.checked);
                  setCurrentPage(1);
                }}
              />
              Show uncategorized only
            </label>
          </div>
        </div>

        <PYQYearVisibility year={year} onYearsLoaded={setAvailableYears} />

        {/* Add / Edit Form */}
        <button
          type="button"
          onClick={() => {
            resetForm();
            setEditorOpen(true);
          }}
          className="inline-flex min-h-9 items-center rounded-lg bg-indigo-700 px-3 text-xs font-semibold text-white"
        >
          Add question
        </button>
        {editorOpen && (
          <AdminDialog
            title={editingQuestionId ? "Edit PYQ" : "Add PYQ"}
            description={year + " · " + paperType}
            onClose={() => setEditorOpen(false)}
            busy={saving}
            protectChanges
            footer={
              <button
                form="admin-pyq-edit"
                disabled={saving}
                type="submit"
                className={
                  ADMIN_ACTION +
                  " px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                }
              >
                {editingQuestionId ? "Update Question" : "Add Question"}
              </button>
            }
          >
            <form
              id="admin-pyq-edit"
              onSubmit={handleSubmit}
              className="bg-white shadow rounded-lg p-6 space-y-4"
            >
              <div>
                <label className="block mb-1 font-medium">Topic</label>
                <select
                  aria-label="Topic"
                  value={topicCategory}
                  onChange={(e) => setTopicCategory(e.target.value)}
                  className={ADMIN_SELECT + " w-full p-2 border rounded"}
                >
                  <option value="">-- Select Topic --</option>
                  {TOPIC_OPTIONS[paperType].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1 font-medium">Question Text</label>
                <textarea
                  aria-label="Question Text"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className={
                    ADMIN_INPUT + " w-full p-2 border rounded h-24 leading-6"
                  }
                  placeholder="Enter the question..."
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Options</label>
                {options.map((opt, i) => (
                  <input
                    aria-label={`Option ${i + 1}`}
                    key={i}
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(i, e.target.value)}
                    className={ADMIN_INPUT + " w-full p-2 mb-2 border rounded"}
                    placeholder={`Option ${i + 1}`}
                  />
                ))}
              </div>

              <div>
                <label className="block mb-1 font-medium">Correct Answer</label>
                <input
                  aria-label="Correct Answer"
                  type="text"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  className={ADMIN_INPUT + " w-full p-2 border rounded"}
                  placeholder="Must match one of the options"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Explanation</label>
                <textarea
                  aria-label="Explanation"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className={
                    ADMIN_INPUT + " w-full p-2 border rounded h-20 leading-6"
                  }
                  placeholder="Add explanation (optional)"
                />
              </div>
            </form>
          </AdminDialog>
        )}

        {/* Questions List */}
        <div className="mt-4">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 !font-sans break-words !text-base sm:!text-lg text-slate-900 text-left">
            Questions List
          </h2>

          {loading && <p className="text-center">Loading...</p>}

          <ul className="space-y-4">
            {currentQuestions.map((q) => (
              <li
                key={q._id}
                className="p-4 border rounded-lg bg-white shadow-sm"
              >
                <p className="font-medium text-slate-800">{q.questionText}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="text-sm text-slate-600">
                    Topic:&nbsp;
                    <span className="font-medium">
                      {q.topicCategory && q.topicCategory !== ""
                        ? q.topicCategory
                        : "—"}
                    </span>
                  </span>

                  {/* Inline Categorize control */}
                  {categorizingId === q._id ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={categorizeValue}
                        onChange={(e) => setCategorizeValue(e.target.value)}
                        className={ADMIN_SELECT + " p-2 border rounded"}
                      >
                        <option value="">-- Select Topic --</option>
                        {TOPIC_OPTIONS[paperType].map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={saveCategorize}
                        disabled={categorizeSaving}
                        className={
                          ADMIN_ACTION +
                          " px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-60"
                        }
                      >
                        {categorizeSaving ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={cancelCategorize}
                        className={
                          ADMIN_ACTION +
                          " px-3 py-1 bg-slate-200 rounded hover:bg-slate-300"
                        }
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startCategorize(q)}
                      className={
                        ADMIN_ACTION +
                        " px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                      }
                    >
                      Categorize
                    </button>
                  )}

                  <div className="ml-auto flex gap-2 flex-wrap">
                    <button
                      type="button"
                      className={
                        ADMIN_ACTION +
                        " px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                      }
                      onClick={() => handleEdit(q)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={
                        ADMIN_ACTION +
                        " px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                      }
                      onClick={() => handleDelete(q._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Pagination */}
          <Pagination
            entriesPerPage={questionsPerPage}
            totalEntries={filteredQuestions.length}
            paginate={setCurrentPage}
            currentPage={currentPage}
          />
        </div>
      </div>
    </AdminFeedbackContext.Provider>
  );
};

export default AddQuestionForm;
