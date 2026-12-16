import { ADMIN_SELECT, ADMIN_INPUT, ADMIN_ACTION } from "./components/AdminUi";
import { AdminFeedbackContext, AdminNotice } from "./components/AdminUi";
import { SERVER_ORIGIN } from "../../util/serverConfig.js";
import { useCallback, useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaSave, FaPlus, FaTimes } from "react-icons/fa";
import { AdminDialog } from "./components/AdminUi";

const MinistryWorkAllocation = () => {
  const [feedback, setFeedback] = useState(null);

  const [ministries, setMinistries] = useState([]);
  const [selectedMinistry, setSelectedMinistry] = useState(null);
  const [newWork, setNewWork] = useState("");
  const [editingWorkIndex, setEditingWorkIndex] = useState(null);
  const [originalWork, setOriginalWork] = useState("");
  const [editingMinistry, setEditingMinistry] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);

  const token = localStorage.getItem("jwtToken");
  const BASE_URL = SERVER_ORIGIN + "/api/v1/"; //This is the Server Base URL
  // const BASE_URL = "http://localhost:5000/api/v1/";

  const fetchMinistries = useCallback(async () => {
    setFeedback(null);

    try {
      const response = await axios.get(`${BASE_URL}aobrManagement`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const filteredMinistries = response.data.filter(
        (ministry) =>
          ministry.allocatedWork && ministry.allocatedWork.length > 0,
      );
      setMinistries(filteredMinistries);
    } catch (error) {
      console.error("Error fetching ministries", error);
      setFeedback({
        tone: "error",
        message: "Could not load ministries.",
        retry: true,
      });
    }
  }, [BASE_URL, token]);
  useEffect(() => {
    fetchMinistries();
  }, [fetchMinistries]);

  const handleMinistryChange = (e) => {
    const selectedId = e.target.value;
    const ministry = ministries.find((ministry) => ministry._id === selectedId);
    setSelectedMinistry(ministry);
  };

  const handleAddWorkChange = (e) => {
    setNewWork(e.target.value);
  };

  const handleAddWork = async () => {
    setFeedback(null);

    if (!newWork.trim()) {
      setFeedback({
        tone: "error",
        message: "Work description cannot be empty.",
      });
      return;
    }

    const updatedMinistry = {
      ...selectedMinistry,
      allocatedWork: [
        ...selectedMinistry.allocatedWork,
        { description: newWork },
      ],
    };

    try {
      await axios.put(
        `${BASE_URL}aobrManagement/${selectedMinistry._id}`,
        updatedMinistry,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setSelectedMinistry(updatedMinistry);
      setNewWork("");
      fetchMinistries();
    } catch (error) {
      console.error("Error adding work", error);
      setFeedback({
        tone: "error",
        message: "Could not add work.",
        retry: false,
      });
    }
  };

  const handleEditWorkChange = (index, value) => {
    const updatedWork = [...selectedMinistry.allocatedWork];
    updatedWork[index].description = value;
    setSelectedMinistry({ ...selectedMinistry, allocatedWork: updatedWork });
  };

  const handleEditClick = (index) => {
    setOriginalWork(selectedMinistry.allocatedWork[index].description);
    setEditingWorkIndex(index);
  };

  const handleCancelEdit = () => {
    const updatedWork = [...selectedMinistry.allocatedWork];
    updatedWork[editingWorkIndex].description = originalWork;
    setSelectedMinistry({ ...selectedMinistry, allocatedWork: updatedWork });
    setEditingWorkIndex(null);
  };

  const handleSaveEdit = async () => {
    setFeedback(null);

    if (
      editingWorkIndex === null ||
      !selectedMinistry.allocatedWork[editingWorkIndex].description.trim()
    ) {
      setFeedback({
        tone: "error",
        message: "Work description cannot be empty.",
      });
      return;
    }

    try {
      await axios.put(
        `${BASE_URL}aobrManagement/${selectedMinistry._id}`,
        selectedMinistry,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setEditingWorkIndex(null);
      fetchMinistries();
    } catch (error) {
      console.error("Error updating work", error);
      setFeedback({
        tone: "error",
        message: "Could not update work.",
        retry: false,
      });
    }
  };

  const handleDeleteWork = (index) => {
    setDeleteIndex(index);
    setIsModalOpen(true);
  };

  const confirmDeleteWork = async () => {
    setFeedback(null);

    const updatedMinistry = {
      ...selectedMinistry,
      allocatedWork: selectedMinistry.allocatedWork.filter(
        (_, i) => i !== deleteIndex,
      ),
    };

    try {
      await axios.put(
        `${BASE_URL}aobrManagement/${selectedMinistry._id}`,
        updatedMinistry,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setSelectedMinistry(updatedMinistry);
      fetchMinistries();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error deleting work", error);
      setFeedback({
        tone: "error",
        message: "Could not delete work.",
        retry: false,
      });
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleMinistryNameChange = (e) => {
    const { name, value } = e.target;
    setSelectedMinistry({ ...selectedMinistry, [name]: value });
  };

  const handleSaveMinistryEdit = async () => {
    setFeedback(null);

    try {
      await axios.put(
        `${BASE_URL}aobrManagement/${selectedMinistry._id}`,
        selectedMinistry,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setEditingMinistry(false);
      fetchMinistries();
    } catch (error) {
      console.error("Error updating ministry", error);
      setFeedback({
        tone: "error",
        message: "Could not update ministry.",
        retry: false,
      });
    }
  };

  return (
    <AdminFeedbackContext.Provider value={feedback}>
      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <AdminNotice
          notice={feedback}
          onDismiss={() => setFeedback(null)}
          onRetry={feedback?.retry ? fetchMinistries : undefined}
        />

        <AdminDialog
          open={isModalOpen}
          title="Delete this work item?"
          onClose={closeModal}
          footer={
            <button
              type="button"
              onClick={confirmDeleteWork}
              className="min-h-9 rounded-lg bg-rose-700 px-3 text-xs font-semibold text-white"
            >
              Delete work item
            </button>
          }
        >
          <p className="text-sm leading-6 text-slate-600">
            {selectedMinistry?.allocatedWork?.[deleteIndex]}
          </p>
          <p className="mt-3 text-xs text-slate-500">
            This action cannot be undone.
          </p>
        </AdminDialog>

        <h2 className="text-xl md:text-lg font-bold mb-4 !font-sans break-words !text-base sm:!text-lg text-slate-900 text-left">
          Ministry Work Allocation
        </h2>

        <div className="mb-4 text-sm md:text-base">
          <label className="block mb-2 text-sm md:text-base">
            Select Ministry/Department
          </label>
          <select
            aria-label="Select Ministry/Department"
            onChange={handleMinistryChange}
            className={ADMIN_SELECT + " p-2 border rounded w-full mb-4"}
          >
            <option className="text-sm md:text-base" value="">
              Select a Ministry/Department
            </option>
            {ministries.map((ministry) => (
              <option
                className="text-sm md:text-base w-11/12"
                key={ministry._id}
                value={ministry._id}
              >
                {ministry.name} ({ministry.type})
              </option>
            ))}
          </select>
        </div>

        {selectedMinistry && (
          <div className="bg-white p-4 rounded shadow-sm">
            {editingMinistry ? (
              <>
                <input
                  aria-label="name"
                  type="text"
                  name="name"
                  value={selectedMinistry.name}
                  onChange={handleMinistryNameChange}
                  className={ADMIN_INPUT + " p-2 border rounded w-full mb-2"}
                />
                {selectedMinistry.type === "Department" && (
                  <div>
                    <label className="block mb-2">Parent Ministry</label>
                    <select
                      aria-label="Parent Ministry"
                      name="parent"
                      value={selectedMinistry.parent}
                      onChange={handleMinistryNameChange}
                      className={
                        ADMIN_SELECT + " p-2 border rounded w-full mb-2"
                      }
                    >
                      <option value="">Select Parent Ministry</option>
                      {ministries
                        .filter((ministry) => ministry.type === "Ministry")
                        .map((ministry) => (
                          <option key={ministry._id} value={ministry._id}>
                            {ministry.name}
                          </option>
                        ))}
                    </select>
                  </div>
                )}
                <div className="flex justify-end mt-4 flex-wrap">
                  <button
                    type="button"
                    onClick={handleSaveMinistryEdit}
                    className={
                      ADMIN_ACTION +
                      " bg-blue-500 text-white px-4 py-2 rounded mr-2 hover:bg-blue-700 transition duration-200"
                    }
                  >
                    <FaSave /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingMinistry(false)}
                    className={
                      ADMIN_ACTION +
                      " bg-slate-500 text-white px-4 py-2 rounded hover:bg-slate-700 transition duration-200"
                    }
                  >
                    <FaTimes /> Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h3 className="text-base md:text-xl font-semibold mb-2 !font-sans break-words">
                    {selectedMinistry.name} ({selectedMinistry.type})
                  </h3>
                  <button
                    aria-label="Edit"
                    type="button"
                    onClick={() => setEditingMinistry(true)}
                    className={
                      ADMIN_ACTION +
                      " bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-700 transition duration-200 mb-4"
                    }
                  >
                    <FaEdit />
                  </button>
                </div>

                <ul className="list-disc list-inside mb-4 text-sm md:text-base">
                  {selectedMinistry.allocatedWork.map((work, index) => (
                    <li
                      key={index}
                      className="mb-2 flex justify-between items-center"
                    >
                      <div className="flex-grow bg-slate-100 rounded-md p-2 hover:shadow-lg hover:bg-teal-100">
                        {editingWorkIndex === index ? (
                          <textarea
                            value={work.description}
                            onChange={(e) =>
                              handleEditWorkChange(index, e.target.value)
                            }
                            className={
                              ADMIN_INPUT +
                              " p-2 border rounded w-full leading-6"
                            }
                            rows={4} // Adjust the number of rows as needed
                          />
                        ) : (
                          <span>{work.description}</span>
                        )}
                      </div>
                      <div className="ml-4 flex space-x-2 text-sm md:text-base flex-wrap">
                        {editingWorkIndex === index ? (
                          <div className="flex flex-col md:flex-row gap-2 flex-wrap">
                            <button
                              aria-label="Save"
                              type="button"
                              onClick={handleSaveEdit}
                              className={
                                ADMIN_ACTION +
                                " bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-700 transition duration-200"
                              }
                            >
                              <FaSave />
                            </button>
                            <button
                              aria-label="Cancel"
                              type="button"
                              onClick={handleCancelEdit}
                              className={
                                ADMIN_ACTION +
                                " bg-slate-500 text-white px-2 py-1 rounded hover:bg-slate-700 transition duration-200"
                              }
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col md:flex-row gap-2 flex-wrap">
                            <button
                              aria-label="Edit"
                              type="button"
                              onClick={() => handleEditClick(index)}
                              className={
                                ADMIN_ACTION +
                                " bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-700 transition duration-200"
                              }
                            >
                              <FaEdit />
                            </button>
                            <button
                              aria-label="Delete"
                              type="button"
                              onClick={() => handleDeleteWork(index)}
                              className={
                                ADMIN_ACTION +
                                " bg-red-500 text-white px-2 py-1 rounded hover:bg-red-700 transition duration-200"
                              }
                            >
                              <FaTrash />
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mb-4">
                  <label className="block mb-2">Add New Work</label>
                  <input
                    aria-label="Add New Work"
                    type="text"
                    value={newWork}
                    onChange={handleAddWorkChange}
                    className={ADMIN_INPUT + " p-2 border rounded w-full mb-2"}
                  />
                  <button
                    type="button"
                    onClick={handleAddWork}
                    className={
                      ADMIN_ACTION +
                      " bg-green-500 text-white px-4 py-2 rounded hover:bg-green-700 transition duration-200 flex gap-2 items-center"
                    }
                  >
                    <span>Add Work</span>
                    <FaPlus />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </AdminFeedbackContext.Provider>
  );
};

export default MinistryWorkAllocation;
