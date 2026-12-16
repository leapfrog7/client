import { ADMIN_ACTION, ADMIN_INPUT } from "./components/AdminUi";
import { AdminFeedbackContext, AdminNotice } from "./components/AdminUi";
import { SERVER_ORIGIN } from "../../util/serverConfig.js";
import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const BASE_URL = SERVER_ORIGIN;
// const BASE_URL = "http://localhost:5000";

const SectionEditor = () => {
  const [feedback, setFeedback] = useState(null);

  const { slug } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("jwtToken");

  const [rule, setRule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newSection, setNewSection] = useState({
    chapterTitle: "",
    ruleNumber: "",
    ruleTitle: "",
    contentBlocks: [],
  });
  const [expandedSections, setExpandedSections] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  const [editSectionIndex, setEditSectionIndex] = useState(null);

  const fetchRule = useCallback(async () => {
    setFeedback(null);

    setLoading(true);
    try {
      const res = await axios.get(
        `${BASE_URL}/api/v1/public/resources/${slug}`,
      );
      setRule(res.data);
    } catch (err) {
      toast.error("Failed to load rule");
      setFeedback({
        tone: "error",
        message: "Failed to load rule.",
        retry: true,
      });
    } finally {
      setLoading(false);
    }
  }, [slug]);
  useEffect(() => {
    fetchRule();
  }, [fetchRule]);

  const handleAddBlock = (type) => {
    const defaultValue = type === "table" ? [["", ""]] : "";
    const block = { type, value: defaultValue, caption: "", link: "" };
    setNewSection((prev) => ({
      ...prev,
      contentBlocks: [...prev.contentBlocks, block],
    }));
  };

  const handleBlockChange = (index, field, value) => {
    const updatedBlocks = [...newSection.contentBlocks];
    updatedBlocks[index][field] = value;
    setNewSection({ ...newSection, contentBlocks: updatedBlocks });
  };

  const filteredSections =
    rule?.sections
      ?.map((section, originalIndex) => ({
        ...section,
        originalIndex,
      }))
      .filter((section) => {
        if (searchTerm.length < 3) return true;

        const lower = searchTerm.toLowerCase();

        const inMetadata =
          section.ruleNumber?.toLowerCase().includes(lower) ||
          section.ruleTitle?.toLowerCase().includes(lower) ||
          section.chapterTitle?.toLowerCase().includes(lower);

        const inBlocks = section.contentBlocks?.some((block) => {
          if (block.type !== "text" && block.type !== "note") return false;

          return String(block.value || "")
            .toLowerCase()
            .includes(lower);
        });

        return inMetadata || inBlocks;
      }) ?? [];

  //Pagination Code
  const [currentPage, setCurrentPage] = useState(1);
  const sectionsPerPage = 5;

  const totalPages = Math.ceil(filteredSections.length / sectionsPerPage);

  useEffect(() => {
    if (totalPages === 0) {
      setCurrentPage(1);
      return;
    }

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const paginatedSections = filteredSections.slice(
    (currentPage - 1) * sectionsPerPage,
    currentPage * sectionsPerPage,
  );

  const getPaginationButtons = () => {
    const buttons = [];
    const maxVisible = 5;

    if (totalPages <= 0) return [];

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) buttons.push(i);
    } else {
      buttons.push(1);

      if (currentPage > 3) buttons.push("...");

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) buttons.push(i);

      if (currentPage < totalPages - 2) buttons.push("...");

      buttons.push(totalPages);
    }

    return buttons;
  };

  const handleSubmitSection = async () => {
    setFeedback(null);

    try {
      console.log("SUBMITTING section payload:", newSection.contentBlocks);

      if (editSectionIndex !== null) {
        await axios.put(
          `${BASE_URL}/api/v1/resourceManagement/${slug}/sections/${editSectionIndex}`,
          newSection,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        toast.success("Section updated");
      } else {
        await axios.post(
          `${BASE_URL}/api/v1/resourceManagement/${slug}/sections`,
          newSection,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        toast.success("Section added");
      }

      setNewSection({
        chapterTitle: newSection.chapterTitle,
        ruleNumber: "",
        ruleTitle: "",
        contentBlocks: [],
      });

      setEditSectionIndex(null);
      fetchRule();
    } catch (err) {
      console.error("Failed to save section:", err);
      setFeedback({
        tone: "error",
        message: "Failed to save section.",
        retry: false,
      });
      toast.error("Failed to save section");
      setFeedback({
        tone: "error",
        message: "Failed to save section.",
        retry: false,
      });
    }
  };

  const handleRemoveBlock = (indexToRemove) => {
    const updatedBlocks = newSection.contentBlocks.filter(
      (_, i) => i !== indexToRemove,
    );
    setNewSection({ ...newSection, contentBlocks: updatedBlocks });
  };

  const handleEditSection = (index) => {
    const sec = rule.sections[index];

    setNewSection({
      chapterTitle: sec.chapterTitle || "",
      ruleNumber: sec.ruleNumber || "",
      ruleTitle: sec.ruleTitle || "",
      contentBlocks: sec.contentBlocks,
    });
    setEditSectionIndex(index);
  };

  const handleDeleteSection = async (indexToRemove) => {
    setFeedback(null);

    try {
      await axios.delete(
        `${BASE_URL}/api/v1/resourceManagement/${slug}/sections/${indexToRemove}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      toast.success("Section deleted");
      fetchRule();
    } catch (err) {
      console.error("Failed to delete section:", err);
      setFeedback({
        tone: "error",
        message: "Failed to delete section.",
        retry: false,
      });
      toast.error("Failed to delete section");
      setFeedback({
        tone: "error",
        message: "Failed to delete section.",
        retry: false,
      });
    }
  };

  const toggleSectionExpansion = (index) => {
    setExpandedSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  if (loading)
    return (
      <p role="status" className="p-4">
        Loading sections…
      </p>
    );
  if (!rule)
    return (
      <AdminNotice
        notice={
          feedback || {
            tone: "error",
            message: "This resource could not be loaded.",
          }
        }
        onRetry={fetchRule}
      />
    );

  return (
    <AdminFeedbackContext.Provider value={feedback}>
      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <AdminNotice
          notice={feedback}
          onDismiss={() => setFeedback(null)}
          onRetry={feedback?.retry ? fetchRule : undefined}
        />

        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <h1 className="text-xl font-bold !font-sans break-words !text-lg sm:!text-xl !leading-7 text-slate-900 text-left">
            Manage Sections – {rule.title}
          </h1>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className={
              ADMIN_ACTION +
              " px-3 py-1 bg-slate-200 rounded hover:bg-slate-300"
            }
          >
            ← Back
          </button>
        </div>

        <div className="space-y-2 mb-6">
          <input
            aria-label="Chapter Title (optional)"
            placeholder="Chapter Title (optional)"
            className={ADMIN_INPUT + " border p-2 rounded w-full"}
            value={newSection.chapterTitle}
            onChange={(e) =>
              setNewSection({ ...newSection, chapterTitle: e.target.value })
            }
          />
          <input
            aria-label="Rule Number (e.g., Rule 5)"
            placeholder="Rule Number (e.g., Rule 5)"
            className={ADMIN_INPUT + " border p-2 rounded w-full"}
            value={newSection.ruleNumber}
            onChange={(e) =>
              setNewSection({ ...newSection, ruleNumber: e.target.value })
            }
          />
          <input
            aria-label="Rule Title (optional)"
            placeholder="Rule Title (optional)"
            className={ADMIN_INPUT + " border p-2 rounded w-full"}
            value={newSection.ruleTitle}
            onChange={(e) =>
              setNewSection({ ...newSection, ruleTitle: e.target.value })
            }
          />

          <div className="space-x-2">
            <button
              type="button"
              onClick={() => handleAddBlock("text")}
              className={ADMIN_ACTION + " px-2 py-1 bg-blue-100 rounded"}
            >
              + Text
            </button>
            <button
              type="button"
              onClick={() => handleAddBlock("table")}
              className={ADMIN_ACTION + " px-2 py-1 bg-green-100 rounded"}
            >
              + Table
            </button>
            <button
              type="button"
              onClick={() => handleAddBlock("note")}
              className={ADMIN_ACTION + " px-2 py-1 bg-yellow-100 rounded"}
            >
              + Note
            </button>
            <button
              type="button"
              onClick={() => handleAddBlock("reference")}
              className={ADMIN_ACTION + " px-2 py-1 bg-indigo-100 rounded"}
            >
              + Reference
            </button>
            <button
              type="button"
              onClick={() => handleAddBlock("image")}
              className={ADMIN_ACTION + " px-2 py-1 bg-pink-100 rounded"}
            >
              + Image
            </button>
          </div>

          {newSection.contentBlocks.map((block, index) => (
            <div key={index} className="border p-3 rounded mt-4 bg-slate-50">
              <p className="font-medium mb-2">
                Block {index + 1} – {block.type}
              </p>
              <button
                type="button"
                className={
                  ADMIN_ACTION +
                  " p-2 rounded mb-2 text-red-800 hover:underline text-xs bg-pink-100"
                }
                onClick={() => handleRemoveBlock(index)}
              >
                Remove
              </button>
              {block.type === "text" || block.type === "note" ? (
                <div className="bg-white border rounded p-2">
                  <ReactQuill
                    theme="snow"
                    value={block.value}
                    onChange={(content) =>
                      handleBlockChange(index, "value", content)
                    }
                    className="bg-white"
                    placeholder="Write your content here..."
                    modules={{
                      toolbar: [
                        [{ header: [1, 2, 3, false] }], // Headers
                        ["bold", "italic", "underline", "strike"], // Basic text formatting
                        [{ list: "ordered" }, { list: "bullet" }], // Lists
                        [{ script: "sub" }, { script: "super" }], // Subscript/superscript
                        [{ indent: "-1" }, { indent: "+1" }], // Indentation
                        [{ direction: "rtl" }], // Right-to-left
                        [{ size: ["small", false, "large", "huge"] }], // Font size
                        [{ color: [] }, { background: [] }], // Font color and background color
                        ["link", "image", "video"], // Media
                        ["blockquote", "code-block"], // Blockquotes and code blocks
                        ["clean"], // Remove formatting
                      ],
                    }}
                  />
                </div>
              ) : block.type === "reference" ? (
                <div className="space-y-2">
                  <input
                    aria-label="Reference Text"
                    placeholder="Reference Text"
                    className={ADMIN_INPUT + " border p-2 rounded w-full"}
                    value={block.value}
                    onChange={(e) =>
                      handleBlockChange(index, "value", e.target.value)
                    }
                  />
                  <input
                    aria-label="Reference URL"
                    placeholder="Reference URL"
                    className={ADMIN_INPUT + " border p-2 rounded w-full"}
                    value={block.link}
                    onChange={(e) =>
                      handleBlockChange(index, "link", e.target.value)
                    }
                  />
                </div>
              ) : block.type === "image" ? (
                <div className="space-y-2">
                  <div className="space-y-2">
                    <input
                      aria-label="Image URL"
                      placeholder="Image URL"
                      className={ADMIN_INPUT + " border p-2 rounded w-full"}
                      value={block.value}
                      onChange={(e) =>
                        handleBlockChange(index, "value", e.target.value)
                      }
                    />
                    {block.value && (
                      <div className="w-full overflow-hidden rounded border">
                        <img
                          src={block.value}
                          alt={block.caption || "Image preview"}
                          className="w-full object-contain max-h-64"
                        />
                      </div>
                    )}
                    <input
                      aria-label="Caption (optional)"
                      placeholder="Caption (optional)"
                      className={ADMIN_INPUT + " border p-2 rounded w-full"}
                      value={block.caption}
                      onChange={(e) =>
                        handleBlockChange(index, "caption", e.target.value)
                      }
                    />
                  </div>

                  <input
                    aria-label="Caption"
                    placeholder="Caption"
                    className={ADMIN_INPUT + " border p-2 rounded w-full"}
                    value={block.caption}
                    onChange={(e) =>
                      handleBlockChange(index, "caption", e.target.value)
                    }
                  />
                </div>
              ) : block.type === "table" ? (
                <div
                  role="region"
                  aria-label="Scrollable table"
                  tabIndex={0}
                  className="overflow-x-auto border rounded p-2 bg-white max-w-full min-w-0 overscroll-x-contain"
                >
                  <table className="min-w-full text-sm">
                    <tbody>
                      {block.value.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, colIdx) => (
                            <td key={colIdx} className="p-1 border">
                              <input
                                type="text"
                                value={cell}
                                onChange={(e) => {
                                  const newTable = [...block.value];
                                  newTable[rowIdx][colIdx] = e.target.value;
                                  handleBlockChange(index, "value", newTable);
                                }}
                                className={
                                  ADMIN_INPUT + " w-full border px-2 py-1"
                                }
                              />
                            </td>
                          ))}
                          <td className="pl-2">
                            <button
                              type="button"
                              className={ADMIN_ACTION + " text-red-500 text-xs"}
                              onClick={() => {
                                const newTable = [...block.value];
                                newTable.splice(rowIdx, 1);
                                handleBlockChange(index, "value", newTable);
                              }}
                            >
                              🗑
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <button
                      type="button"
                      className={
                        ADMIN_ACTION + " text-sm text-blue-600 hover:underline"
                      }
                      onClick={() => {
                        const colCount = block.value[0]?.length || 1;
                        const newRow = Array(colCount).fill("");
                        handleBlockChange(index, "value", [
                          ...block.value,
                          newRow,
                        ]);
                      }}
                    >
                      + Row
                    </button>
                    <button
                      type="button"
                      className={
                        ADMIN_ACTION + " text-sm text-green-600 hover:underline"
                      }
                      onClick={() => {
                        const newTable = block.value.map((row) => [...row, ""]);
                        handleBlockChange(index, "value", newTable);
                      }}
                    >
                      + Column
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ))}

          <button
            type="button"
            onClick={handleSubmitSection}
            className={
              ADMIN_ACTION +
              " mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            }
          >
            Save Section
          </button>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-2 !font-sans break-words !text-base sm:!text-lg text-slate-900 text-left">
            Existing Sections
          </h2>
          <div className="mb-4">
            <input
              aria-label="Search sections..."
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sections..."
              className={ADMIN_INPUT + " border p-2 rounded w-full"}
            />
          </div>

          {rule.sections && rule.sections.length > 0 ? (
            <ul className="space-y-2">
              {paginatedSections.map((sec) => {
                const actualIndex = sec.originalIndex;

                return (
                  <li
                    key={actualIndex}
                    className="bg-white border rounded p-3 shadow-sm space-y-2"
                  >
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <div>
                        <p className="font-semibold">
                          {sec.ruleNumber} – {sec.ruleTitle}
                        </p>
                        <p className="text-sm text-slate-500">
                          {sec.chapterTitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        className={
                          ADMIN_ACTION +
                          " text-sm text-blue-600 hover:underline"
                        }
                        onClick={() => toggleSectionExpansion(actualIndex)}
                      >
                        {expandedSections[actualIndex]
                          ? "Hide content"
                          : "Show content"}
                      </button>
                    </div>

                    <div className="flex gap-4 text-sm flex-wrap">
                      <button
                        type="button"
                        className={
                          ADMIN_ACTION + " text-blue-600 hover:underline"
                        }
                        onClick={() => handleEditSection(actualIndex)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={
                          ADMIN_ACTION + " text-red-600 hover:underline"
                        }
                        onClick={() => handleDeleteSection(actualIndex)}
                      >
                        Delete
                      </button>
                    </div>

                    {expandedSections[actualIndex] && (
                      <div className="mt-2 space-y-3">
                        {sec.contentBlocks.map((block, bIdx) => {
                          if (block.type === "text" || block.type === "note") {
                            console.log(
                              `Block ${bIdx + 1} HTML value:`,
                              block.value,
                            );
                          }

                          return (
                            <div
                              key={bIdx}
                              className="border p-2 rounded bg-slate-50"
                            >
                              <p className="text-xs font-semibold text-slate-600 mb-1">
                                Block {bIdx + 1} – {block.type}
                              </p>

                              {block.type === "text" ||
                              block.type === "note" ? (
                                <div
                                  className="prose max-w-none text-sm [&_p]:my-1"
                                  dangerouslySetInnerHTML={{
                                    __html: block.value,
                                  }}
                                />
                              ) : block.type === "image" ? (
                                <div>
                                  <img
                                    src={block.value}
                                    alt={block.caption || "Image"}
                                    className="max-w-full max-h-64 rounded"
                                  />
                                  {block.caption && (
                                    <p className="text-xs text-slate-500 italic mt-1">
                                      {block.caption}
                                    </p>
                                  )}
                                </div>
                              ) : block.type === "table" &&
                                Array.isArray(block.value) ? (
                                <table className="table-auto text-sm border">
                                  <tbody>
                                    {block.value.map((row, rIdx) => (
                                      <tr key={rIdx}>
                                        {row.map((cell, cIdx) => (
                                          <td key={cIdx} className="border p-1">
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : block.type === "reference" ? (
                                <a
                                  href={block.link}
                                  className="text-blue-600 underline text-sm"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {block.value}
                                </a>
                              ) : (
                                <p className="text-slate-500 italic text-sm">
                                  Unsupported block type
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No sections added yet.</p>
          )}
        </div>
        {filteredSections.length > 0 && (
          <div className="flex justify-center mt-6 space-x-1 text-sm flex-wrap">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className={ADMIN_ACTION + " px-3 py-1 border rounded"}
            >
              Prev
            </button>

            {getPaginationButtons().map((num, idx) =>
              num === "..." ? (
                <span key={idx} className="px-2 py-1 text-slate-500">
                  ...
                </span>
              ) : (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setCurrentPage(num)}
                  className={[
                    `px-3 py-1 border rounded ${
                      currentPage === num
                        ? "bg-blue-600 text-white"
                        : "hover:bg-gray-100"
                    }`,
                    ADMIN_ACTION,
                    "",
                  ].join(" ")}
                >
                  {num}
                </button>
              ),
            )}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={totalPages === 0 || currentPage === totalPages}
              className={ADMIN_ACTION + " px-3 py-1 border rounded"}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </AdminFeedbackContext.Provider>
  );
};

export default SectionEditor;
