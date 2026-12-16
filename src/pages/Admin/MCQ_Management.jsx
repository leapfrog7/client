import { ADMIN_ACTION, ADMIN_SELECT, ADMIN_INPUT } from "./components/AdminUi";
import { AdminFeedbackContext, AdminNotice } from "./components/AdminUi";
import { AdminDialog } from "./components/AdminUi";
import { SERVER_ORIGIN } from "../../util/serverConfig.js";
import { useCallback, useState, useEffect } from "react";
import axios from "axios";
import { CiCirclePlus } from "react-icons/ci";

const MCQManagement = () => {
  const [busy, setBusy] = useState(false);

  const [feedback, setFeedback] = useState(null);

  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [questions, setQuestions] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [newQuestion, setNewQuestion] = useState({
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    explanation: "",
    topic: selectedTopic,
  });
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState(null);

  const questionsPerPage = 10;
  const token = localStorage.getItem("jwtToken");

  const BASE_URL = SERVER_ORIGIN + "/api/v1/"; //This is the Server Base URL
  // const BASE_URL = "http://localhost:5000/api/v1/";

  const fetchTopics = useCallback(async () => {
    setFeedback(null);

    try {
      const response = await axios.get(`${BASE_URL}mcqManagement/topics`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setTopics(response.data);
    } catch (error) {
      console.error("Error fetching topics", error);
      setFeedback({
        tone: "error",
        message: "Could not load topics.",
        retry: true,
      });
    }
  }, [BASE_URL, token]);

  const fetchQuestions = useCallback(async () => {
    setFeedback(null);

    try {
      const response = await axios.get(`${BASE_URL}mcqManagement`, {
        params: { topicId: selectedTopic },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setQuestions(response.data);
    } catch (error) {
      console.error("Error fetching questions", error);
      setFeedback({
        tone: "error",
        message: "Could not load questions.",
        retry: true,
      });
    }
  }, [BASE_URL, token, selectedTopic]);
  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);
  useEffect(() => {
    if (selectedTopic) {
      fetchQuestions();
      setNewQuestion((prev) => ({ ...prev, topic: selectedTopic }));
    }
  }, [fetchQuestions, selectedTopic]);

  const handleTopicChange = (e) => {
    setSelectedTopic(e.target.value);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleQuestionClick = (id) => {
    setExpandedQuestionId(expandedQuestionId === id ? null : id);
  };

  const handleEditClick = (question) => {
    setEditingQuestion(question);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingQuestion({ ...editingQuestion, [name]: value });
  };

  const handleSaveClick = async () => {
    if (busy) return;

    setFeedback(null);

    // Check if any text element is empty
    if (
      !editingQuestion.questionText ||
      !editingQuestion.correctAnswer ||
      !editingQuestion.explanation ||
      editingQuestion.options.some((option) => !option)
    ) {
      setFeedback({ tone: "error", message: "All fields must be filled out." });
      return;
    }

    // Check if correct answer matches one of the options
    if (!editingQuestion.options.includes(editingQuestion.correctAnswer)) {
      setFeedback({
        tone: "error",
        message: "Correct answer must match one of the options.",
      });
      return;
    }
    setBusy(true);
    try {
      await axios.put(
        `${BASE_URL}mcqManagement/${editingQuestion._id}`,
        editingQuestion,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setEditingQuestion(null);
      fetchQuestions();
    } catch (error) {
      console.error("Error updating question", error);
      setFeedback({
        tone: "error",
        message: "Could not update question.",
        retry: false,
      });
    } finally {
      setBusy(false);
    }
  };

  const filteredQuestions = questions.filter((question) =>
    question.questionText.toLowerCase().includes(searchText.toLowerCase()),
  );

  const indexOfLastQuestion = currentPage * questionsPerPage;
  const indexOfFirstQuestion = indexOfLastQuestion - questionsPerPage;
  const currentQuestions = filteredQuestions.slice(
    indexOfFirstQuestion,
    indexOfLastQuestion,
  );

  const totalPages = Math.ceil(filteredQuestions.length / questionsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // const renderPagination = () => {
  //   const pageNumbers = [];
  //   const maxPageNumbersToShow = 5;
  //   let startPage = Math.max(
  //     currentPage - Math.floor(maxPageNumbersToShow / 2),
  //     1
  //   );
  //   let endPage = Math.min(startPage + maxPageNumbersToShow - 1, totalPages);

  //   if (endPage - startPage + 1 < maxPageNumbersToShow) {
  //     startPage = Math.max(endPage - maxPageNumbersToShow + 1, 1);
  //   }

  //   for (let i = startPage; i <= endPage; i++) {
  //     pageNumbers.push(
  //       <button
  //         key={i}
  //         onClick={() => paginate(i)}
  //         className={`px-4 py-2 mx-1 rounded ${
  //           currentPage === i
  //             ? "bg-blue-500 text-white"
  //             : "bg-gray-200 text-gray-700"
  //         } hover:bg-blue-700 transition duration-200`}
  //       >
  //         {i}
  //       </button>
  //     );
  //   }

  //   return pageNumbers;
  // };

  const renderPagination = () => {
    const pageNumbers = [];
    const maxPageNumbersToShow = 3; // Show only 3 pages at a time
    const totalPages = Math.ceil(filteredQuestions.length / questionsPerPage);

    let startPage = Math.max(currentPage - 1, 1);
    let endPage = Math.min(startPage + maxPageNumbersToShow - 1, totalPages);

    if (endPage - startPage + 1 < maxPageNumbersToShow) {
      startPage = Math.max(endPage - maxPageNumbersToShow + 1, 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(
        <button
          type="button"
          key={i}
          onClick={() => paginate(i)}
          className={[
            `px-3 py-1 mx-1 rounded-md ${
              currentPage === i
                ? "bg-blue-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`,
            ADMIN_ACTION,
            "",
          ].join(" ")}
        >
          {i}
        </button>,
      );
    }

    return (
      <div className="flex justify-center items-center gap-2 mt-4 text-sm flex-wrap">
        <button
          type="button"
          onClick={() => paginate(1)}
          disabled={currentPage === 1}
          className={
            ADMIN_ACTION +
            " px-3 py-1 bg-slate-200 rounded-md hover:bg-slate-300"
          }
        >
          First
        </button>

        <button
          type="button"
          onClick={() => paginate(currentPage - 1)}
          disabled={currentPage === 1}
          className={
            ADMIN_ACTION +
            " px-3 py-1 bg-slate-200 rounded-md hover:bg-slate-300"
          }
        >
          Prev
        </button>

        {pageNumbers}

        <button
          type="button"
          onClick={() => paginate(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={
            ADMIN_ACTION +
            " px-3 py-1 bg-slate-200 rounded-md hover:bg-slate-300"
          }
        >
          Next
        </button>

        <button
          type="button"
          onClick={() => paginate(totalPages)}
          disabled={currentPage === totalPages}
          className={
            ADMIN_ACTION +
            " px-3 py-1 bg-slate-200 rounded-md hover:bg-slate-300"
          }
        >
          Last
        </button>
      </div>
    );
  };

  const handleAddQuestionChange = (e) => {
    const { name, value } = e.target;
    setNewQuestion({ ...newQuestion, [name]: value });
  };

  const handleAddOptionChange = (index, value) => {
    const options = [...newQuestion.options];
    options[index] = value;
    setNewQuestion({ ...newQuestion, options });
  };

  const handleAddQuestion = async () => {
    if (busy) return;

    setFeedback(null);

    // Check if any text element is empty
    if (
      !newQuestion.questionText ||
      !newQuestion.correctAnswer ||
      !newQuestion.explanation ||
      newQuestion.options.some((option) => !option)
    ) {
      setFeedback({ tone: "error", message: "All fields must be filled out." });
      return;
    }

    // Check if correct answer matches one of the options
    if (!newQuestion.options.includes(newQuestion.correctAnswer)) {
      setFeedback({
        tone: "error",
        message: "Correct answer must match one of the options.",
      });
      return;
    }
    setBusy(true);
    try {
      const token = localStorage.getItem("jwtToken");
      await axios.post(`${BASE_URL}mcqManagement`, newQuestion, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      //Resetting the form field
      newQuestion.questionText = "";
      newQuestion.options = ["", "", "", ""];
      newQuestion.correctAnswer = "";
      newQuestion.explanation = "";

      setShowAddQuestionModal(false);
      fetchQuestions(); // Refresh questions list
    } catch (error) {
      console.error("Error adding question", error);
      setFeedback({
        tone: "error",
        message: "Could not add question.",
        retry: false,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteClick = (question) => {
    setQuestionToDelete(question);
  };

  const confirmDeleteQuestion = async () => {
    if (busy) return;

    setFeedback(null);

    setBusy(true);
    try {
      const token = localStorage.getItem("jwtToken");
      await axios.delete(`${BASE_URL}mcqManagement/${questionToDelete._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setQuestionToDelete(null);
      fetchQuestions(); // Refresh questions list
    } catch (error) {
      console.error("Error deleting question", error);
      setFeedback({
        tone: "error",
        message: "Could not delete question.",
        retry: false,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminFeedbackContext.Provider value={feedback}>
      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <AdminNotice
          notice={feedback}
          onDismiss={() => setFeedback(null)}
          onRetry={
            feedback?.retry
              ? () => (selectedTopic ? fetchQuestions() : fetchTopics())
              : undefined
          }
        />

        <h2 className="text-xl font-bold mb-4 !font-sans break-words text-slate-900 text-left">
          MCQ Management
        </h2>

        <div className="mb-3 flex flex-wrap items-end justify-between gap-2 text-xs">
          <div className="flex flex-col md:flex-row gap-2 flex-wrap">
            <label className="mr-4">Select Topic: </label>
            <select
              aria-label="Select Topic:"
              value={selectedTopic}
              onChange={handleTopicChange}
              className={ADMIN_SELECT + " p-2 border rounded"}
            >
              <option value="">Select a topic</option>
              {topics.map((topic) => (
                <option key={topic._id} value={topic._id}>
                  {topic.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className={
              ADMIN_ACTION +
              " bg-green-700 text-white px-2 py-2 md:px-4 rounded hover:bg-green-800 transition duration-200 flex items-center gap-1"
            }
            disabled={!selectedTopic || busy}
            title={!selectedTopic ? "Choose a topic first" : "Add a question"}
            onClick={() => {
              setFeedback(null);
              setShowAddQuestionModal(true);
            }}
          >
            <span>Add question</span>
            <CiCirclePlus />
          </button>
        </div>

        {selectedTopic && (
          <div className="mb-4 flex gap-4 items-center flex-wrap">
            <h3 className="text-sm md:text-base font-semibold text-customFuchsia !font-sans break-words">
              Topic:{" "}
              {topics.find((topic) => topic._id === selectedTopic)?.title}
            </h3>
            <p className="text-sm md:text-base font-semibold text-customPink">
              Total Questions: {questions.length}
            </p>
          </div>
        )}

        <div className="mb-4">
          <input
            aria-label="Search questions..."
            type="text"
            placeholder="Search questions..."
            value={searchText}
            onChange={handleSearchChange}
            className={ADMIN_INPUT + " p-2 border rounded w-full"}
          />
        </div>

        <div>
          {currentQuestions.map((question) => (
            <div
              key={question._id}
              className="mb-4 border px-4 py-2 shadow-md bg-white rounded"
            >
              <div
                className={`cursor-pointer text-sm md:text-base font-semibold whitespace-pre-line p-2 ${
                  expandedQuestionId === question._id
                    ? "bg-teal-50"
                    : " hover:bg-blue-50"
                }`}
                onClick={() => handleQuestionClick(question._id)}
              >
                {question.questionText}
              </div>
              {expandedQuestionId === question._id && (
                <div className="mt-2">
                  <div className="mt-2 text-sm md:text-base">
                    <strong>Options:</strong>
                    <ul className="list-disc list-inside">
                      {question.options.map((option, index) => (
                        <li key={index} className="ml-4">
                          {option}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-2 text-sm md:text-base">
                    <strong>Correct Answer:</strong> {question.correctAnswer}
                  </div>
                  <div className="mt-2 text-sm md:text-base whitespace-pre-line">
                    <strong>Explanation:</strong> {question.explanation}
                  </div>
                  <div className="mt-4 flex gap-6 text-sm md:text-base flex-wrap">
                    <button
                      type="button"
                      className={
                        ADMIN_ACTION +
                        " bg-yellow-500 text-white px-4 py-2 rounded ml-2 hover:bg-yellow-700 transition duration-200"
                      }
                      onClick={() => handleEditClick(question)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={
                        ADMIN_ACTION +
                        " bg-red-500 text-white px-4 py-2 rounded ml-2 hover:bg-red-700 transition duration-200"
                      }
                      onClick={() => handleDeleteClick(question)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {editingQuestion && (
          <AdminDialog
            title="Edit question"
            onClose={() => setEditingQuestion(null)}
            busy={busy}
            protectChanges
            footer={
              <button
                disabled={busy}
                type="button"
                onClick={handleSaveClick}
                className={
                  ADMIN_ACTION +
                  " bg-blue-500 text-white px-4 py-2 rounded mr-2 hover:bg-blue-700 transition duration-200"
                }
              >
                Save
              </button>
            }
          >
            <div className="mb-2">
              <label className="block">Question Text</label>
              <textarea
                aria-label="Question Text"
                name="questionText"
                value={editingQuestion.questionText}
                onChange={handleEditChange}
                className={ADMIN_INPUT + " p-2 border rounded w-full leading-6"}
              />
            </div>
            <div className="mb-2">
              <label className="block">Options</label>
              {editingQuestion.options.map((option, index) => (
                <input
                  aria-label={"Option " + (index + 1)}
                  key={index}
                  type="text"
                  name={`option-${index}`}
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...editingQuestion.options];
                    newOptions[index] = e.target.value;
                    setEditingQuestion({
                      ...editingQuestion,
                      options: newOptions,
                    });
                  }}
                  className={ADMIN_INPUT + " p-2 border rounded w-full mb-1"}
                />
              ))}
            </div>
            <div className="mb-2">
              <label className="block">Correct Answer</label>
              <input
                aria-label="Correct Answer"
                type="text"
                name="correctAnswer"
                value={editingQuestion.correctAnswer}
                onChange={handleEditChange}
                className={ADMIN_INPUT + " p-2 border rounded w-full"}
              />
            </div>
            <div className="mb-2">
              <label className="block">Explanation</label>
              <textarea
                aria-label="Explanation"
                name="explanation"
                value={editingQuestion.explanation}
                onChange={handleEditChange}
                className={ADMIN_INPUT + " p-2 border rounded w-full leading-6"}
              />
            </div>
          </AdminDialog>
        )}
        {/* Modal for Adding Question */}
        {showAddQuestionModal && (
          <AdminDialog
            title="Add question"
            onClose={() => {
              setShowAddQuestionModal(false);
              setNewQuestion({
                questionText: "",
                options: ["", "", "", ""],
                correctAnswer: "",
                explanation: "",
                topic: selectedTopic,
              });
            }}
            busy={busy}
            protectChanges
            footer={
              <button
                disabled={busy}
                type="button"
                onClick={handleAddQuestion}
                className={
                  ADMIN_ACTION +
                  " bg-blue-500 text-white px-4 py-2 rounded mr-2 hover:bg-blue-700 transition duration-200"
                }
              >
                Add
              </button>
            }
          >
            <div className="mb-2">
              <label className="block">Question Text</label>
              <textarea
                aria-label="Question Text"
                name="questionText"
                value={newQuestion.questionText}
                onChange={handleAddQuestionChange}
                className={ADMIN_INPUT + " p-2 border rounded w-full leading-6"}
              />
            </div>
            <div className="mb-2">
              <label className="block">Options</label>
              {newQuestion.options.map((option, index) => (
                <input
                  aria-label={"Option " + (index + 1)}
                  key={index}
                  type="text"
                  name={`option-${index}`}
                  value={option}
                  onChange={(e) => handleAddOptionChange(index, e.target.value)}
                  className={ADMIN_INPUT + " p-2 border rounded w-full mb-1"}
                />
              ))}
            </div>
            <div className="mb-2">
              <label className="block">Correct Answer</label>
              <input
                aria-label="Correct Answer"
                type="text"
                name="correctAnswer"
                value={newQuestion.correctAnswer}
                onChange={handleAddQuestionChange}
                className={ADMIN_INPUT + " p-2 border rounded w-full"}
              />
            </div>
            <div className="mb-2">
              <label className="block">Explanation</label>
              <textarea
                aria-label="Explanation"
                name="explanation"
                value={newQuestion.explanation}
                onChange={handleAddQuestionChange}
                className={ADMIN_INPUT + " p-2 border rounded w-full leading-6"}
              />
            </div>
          </AdminDialog>
        )}

        {/* Modal for seeking confirmation for delete */}
        {questionToDelete && (
          <AdminDialog
            title="Delete question permanently?"
            onClose={() => setQuestionToDelete(null)}
            busy={busy}
            footer={
              <button
                disabled={busy}
                type="button"
                onClick={confirmDeleteQuestion}
                className={
                  ADMIN_ACTION +
                  " bg-red-500 text-white px-4 py-2 rounded mr-2 hover:bg-red-700 transition duration-200"
                }
              >
                Delete
              </button>
            }
          >
            <p>
              Are you sure you want to delete this question? This action cannot
              be undone.
            </p>
          </AdminDialog>
        )}

        <div className="mt-4">
          <div className="flex justify-center items-center flex-wrap">
            {renderPagination()}
          </div>
          <div className="flex justify-center items-center mt-4 flex-wrap">
            <button
              type="button"
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={
                ADMIN_ACTION +
                " bg-blue-500 text-white px-4 py-2 rounded mr-2 hover:bg-blue-700 transition duration-200"
              }
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={
                ADMIN_ACTION +
                " bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 transition duration-200"
              }
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </AdminFeedbackContext.Provider>
  );
};

export default MCQManagement;
