import { ADMIN_ACTION, ADMIN_INPUT, ADMIN_SELECT } from "./components/AdminUi";
import { AdminFeedbackContext, AdminNotice } from "./components/AdminUi";
import { AdminDialog } from "./components/AdminUi";
import { SERVER_ORIGIN } from "../../util/serverConfig.js";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const BASE_URL = SERVER_ORIGIN;
// const BASE_URL = "http://localhost:5000";

const ResourceManagement = () => {
  const [feedback, setFeedback] = useState(null);

  const [resources, setResources] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editSlug, setEditSlug] = useState("");
  const titleInputRef = useRef(null);
  const token = localStorage.getItem("jwtToken");
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    authority: "",
    type: "Rule",
    tags: "",
    image: "",
  });

  const fetchResources = async () => {
    setFeedback(null);

    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/v1/public/resources`);
      setResources(res.data);
    } catch (err) {
      toast.error("Failed to fetch resources");
      setFeedback({
        tone: "error",
        message: "Failed to fetch resources.",
        retry: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  useEffect(() => {
    if (modalOpen && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [modalOpen]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      authority: "",
      type: "Rule",
      tags: "",
      image: "",
    });
    setEditId(null);
    setEditSlug("");
  };

  const handleSubmit = async (e) => {
    setFeedback(null);

    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const payload = {
      ...formData,
      tags: formData.tags.split(",").map((t) => t.trim()),
      slug: editId
        ? editSlug
        : formData.title.toLowerCase().replace(/\s+/g, "-"),
    };

    try {
      if (editId) {
        await axios.put(
          `${BASE_URL}/api/v1/resourceManagement/${payload.slug}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        toast.success("Resource updated successfully");
      } else {
        await axios.post(`${BASE_URL}/api/v1/resourceManagement`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        toast.success("Resource created successfully");
      }
      setModalOpen(false);
      fetchResources();
      resetForm();
    } catch (err) {
      toast.error("Submission failed");
      setFeedback({
        tone: "error",
        message: "Submission failed.",
        retry: false,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (resource) => {
    setFormData({
      title: resource.title,
      description: resource.description,
      authority: resource.authority,
      type: resource.type,
      tags: (resource.tags || []).join(", "),
      image: resource.image || "",
    });
    setEditId(resource._id);
    setEditSlug(
      resource.slug || resource.title.toLowerCase().replace(/\s+/g, "-"),
    );
    setModalOpen(true);
  };

  return (
    <AdminFeedbackContext.Provider value={feedback}>
      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <AdminNotice
          notice={feedback}
          onDismiss={() => setFeedback(null)}
          onRetry={feedback?.retry ? fetchResources : undefined}
        />

        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h1 className="text-lg font-bold !font-sans break-words !text-lg sm:!text-xl !leading-7 text-slate-900 text-left">
            Resource Management
          </h1>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className={
              ADMIN_ACTION +
              " px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
            }
          >
            + Add New Resource
          </button>
        </div>

        {modalOpen && (
          <AdminDialog
            title={editId ? "Edit resource" : "Add resource"}
            onClose={() => setModalOpen(false)}
            busy={saving}
            protectChanges
            footer={
              <button
                form="admin-resource-edit"
                disabled={saving}
                type="submit"
                className={
                  ADMIN_ACTION +
                  " bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                }
              >
                {editId ? "Update Resource" : "Create Resource"}
              </button>
            }
          >
            <form
              id="admin-resource-edit"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Rule Title
                </span>
                <input
                  aria-label="Rule Title"
                  ref={titleInputRef}
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Rule Title"
                  className={ADMIN_INPUT + " border p-2 rounded w-full"}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Description
                </span>
                <textarea
                  aria-label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Description"
                  className={
                    ADMIN_INPUT + " border p-2 rounded w-full leading-6"
                  }
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Issuing Authority
                </span>
                <input
                  aria-label="Issuing Authority"
                  name="authority"
                  value={formData.authority}
                  onChange={handleInputChange}
                  placeholder="Issuing Authority"
                  className={ADMIN_INPUT + " border p-2 rounded w-full"}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                  type
                </span>
                <select
                  aria-label="type"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className={ADMIN_SELECT + " border p-2 rounded w-full"}
                >
                  <option value="Rule">Rule</option>
                  <option value="Act">Act</option>
                  <option value="Manual">Manual</option>
                  <option value="Circular">Circular</option>
                  <option value="Order">Order</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Comma separated tags
                </span>
                <input
                  aria-label="Comma-separated tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="Comma-separated tags"
                  className={ADMIN_INPUT + " border p-2 rounded w-full"}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Image URL (optional)
                </span>
                <input
                  aria-label="Image URL (optional)"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="Image URL (optional)"
                  className={ADMIN_INPUT + " border p-2 rounded w-full"}
                />
              </label>
            </form>
          </AdminDialog>
        )}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div
            role="region"
            aria-label="Scrollable table"
            tabIndex={0}
            className="overflow-x-auto border rounded max-w-full min-w-0 overscroll-x-contain"
          >
            <table className="min-w-full table-auto text-sm block w-full md:table !text-xs md:!text-[13px]">
              <thead className="bg-slate-100 text-slate-700 hidden md:table-header-group">
                <tr>
                  <th className="p-3 text-left">Title</th>
                  <th className="p-3 text-left">Nodal Authority</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Tags</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="block space-y-2 md:table-row-group md:space-y-0">
                {resources.map((res) => (
                  <tr
                    key={res._id}
                    className="border-t border-slate-200 grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl border border-slate-200 bg-white p-3 text-left md:table-row md:rounded-none md:border-0 md:p-0"
                  >
                    <td className="p-3 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto col-span-2">
                      <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                        Title
                      </span>
                      {res.title}
                    </td>
                    <td className="p-3 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 ">
                      <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                        Nodal Authority
                      </span>
                      {res.authority || "-"}
                    </td>
                    <td className="p-3 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 ">
                      <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                        Type
                      </span>
                      {res.type}
                    </td>
                    <td className="p-3 block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 ">
                      <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                        Tags
                      </span>
                      {res.tags.join(", ")}
                    </td>
                    <td className="p-3 flex gap-2 flex-col md:flex-row items-center justify-center block min-w-0 [overflow-wrap:anywhere] !border-0 !p-0 md:table-cell md:!border-b md:!p-3 !w-auto col-span-2">
                      <span className="mb-1 block text-[10px] font-semibold text-slate-500 md:hidden">
                        Actions
                      </span>
                      <button
                        type="button"
                        className={
                          ADMIN_ACTION +
                          " text-blue-600 hover:underline mr-2 bg-blue-100 px-4 py-2 rounded"
                        }
                        onClick={() => handleEdit(res)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={
                          ADMIN_ACTION +
                          " text-purple-600 hover:underline bg-purple-100 px-4 py-2 rounded"
                        }
                        onClick={() =>
                          navigate(`../resourceMgmt/${res.slug}/sections`)
                        }
                      >
                        See Sections
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminFeedbackContext.Provider>
  );
};

export default ResourceManagement;
