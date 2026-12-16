import { useId, useRef, useState } from "react";
import axios from "axios";
import {
  CheckCircle2,
  ShieldCheck,
  FileCheck2,
  ThumbsUp,
  MessageSquare,
  LoaderCircle,
} from "lucide-react";
import { SERVER_ORIGIN } from "../../../util/serverConfig";
import { PDF_BUTTON, PDF_INPUT } from "./PdfControls";

export default function PdfWorkspaceSupport() {
  const id = useId();
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("Suggestion");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const sending = useRef(false);
  const submit = async (payload) => {
    if (sending.current || sent) return;
    sending.current = true;
    setPending(true);
    setError("");
    try {
      const response = await axios.post(
        SERVER_ORIGIN + "/api/v1/generalFeedback",
        { page: "/pdfTools", ...payload },
        { timeout: 15000 },
      );
      if (response.data?.success === false)
        throw new Error("Feedback not accepted");
      setSent(true);
    } catch {
      setError(
        "Your feedback could not be sent. Please try again; any message you entered has been kept.",
      );
    } finally {
      sending.current = false;
      setPending(false);
    }
  };
  return (
    <footer className="mt-5 space-y-4 border-t border-slate-200 pt-4 sm:mt-6">
      <aside
        aria-label="Document guidance"
        className="grid gap-3 sm:grid-cols-2"
      >
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div className="min-w-0">
            <h2 className="!font-sans !text-sm md:!text-base font-semibold text-slate-800">
              Your files stay on your device
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500 md:text-sm">
              Files and page edits clear on refresh or exit. Saved format
              settings remain on this device; website analytics and feedback are
              separate.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
          <div className="min-w-0">
            <h2 className="!font-sans !text-sm md:!text-base font-semibold text-slate-800">
              Keep a copy of your original
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500 md:text-sm">
              Editing may invalidate digital signatures. Merging or splitting
              may not preserve bookmarks or interactive form structure.
            </p>
          </div>
        </div>
      </aside>
      <p className="text-xs leading-5 text-slate-500 md:text-sm">
        Workspace limits: 50 MB per file · 100 MB total · 30 files · 1,000 pages
        per operation.
      </p>
      <section
        aria-label="Feedback about PDF tools"
        aria-busy={pending}
        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4"
      >
        {sent ? (
          <p
            role="status"
            className="flex items-center gap-2 text-sm font-medium text-emerald-800 md:text-base"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            Thanks — your feedback helps improve these tools.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id={id + "-feedback"}
                  className="!font-sans !text-base md:!text-lg font-semibold text-slate-800"
                >
                  How did these tools work for you?
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-500 md:text-sm">
                  Found a problem or have an idea? Tell us what would help.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    submit({
                      category: "Praise",
                      message: "This page was helpful.",
                    })
                  }
                  className={
                    PDF_BUTTON +
                    " border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }
                >
                  <ThumbsUp className="h-4 w-4 shrink-0" />
                  Helpful
                </button>
                <button
                  type="button"
                  disabled={pending}
                  aria-expanded={showForm}
                  aria-controls={id + "-form"}
                  onClick={() => setShowForm(true)}
                  className={
                    PDF_BUTTON +
                    " border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                  }
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  Suggest an improvement
                </button>
              </div>
            </div>
            {error && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-red-50 p-2.5 text-sm leading-5 text-red-800"
              >
                {error}
              </p>
            )}
            {showForm && (
              <form
                id={id + "-form"}
                aria-label="PDF tools feedback"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!message.trim()) {
                    setError("Please describe the issue or suggestion.");
                    return;
                  }
                  submit({
                    category,
                    message: message.trim(),
                    name: name.trim() || undefined,
                    email: email.trim() || undefined,
                  });
                }}
                className="mt-4 space-y-3 border-t border-slate-200 pt-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-slate-700 md:text-base">
                    Feedback type
                    <select
                      value={category}
                      disabled={pending}
                      onChange={(event) => setCategory(event.target.value)}
                      className={PDF_INPUT + " mt-1 w-full"}
                    >
                      <option value="Suggestion">Suggestion</option>
                      <option value="Bug">Something is not working</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="block text-sm font-medium text-slate-700 md:text-base">
                    Name (optional)
                    <input
                      value={name}
                      maxLength={100}
                      autoComplete="name"
                      disabled={pending}
                      onChange={(event) => setName(event.target.value)}
                      className={PDF_INPUT + " mt-1 w-full"}
                    />
                  </label>
                </div>
                <label className="block text-sm font-medium text-slate-700 md:text-base">
                  Your feedback
                  <textarea
                    aria-label="Your feedback"
                    value={message}
                    required
                    maxLength={2000}
                    rows={3}
                    disabled={pending}
                    onChange={(event) => setMessage(event.target.value)}
                    aria-describedby={id + "-privacy"}
                    className={PDF_INPUT + " mt-1 block w-full resize-y"}
                  />
                </label>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="block min-w-0 flex-1 text-sm font-medium text-slate-700 md:text-base">
                    Email (optional)
                    <input
                      type="email"
                      value={email}
                      maxLength={254}
                      autoComplete="email"
                      disabled={pending}
                      onChange={(event) => setEmail(event.target.value)}
                      className={PDF_INPUT + " mt-1 w-full"}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={pending}
                    className={
                      PDF_BUTTON +
                      " bg-indigo-600 text-white hover:bg-indigo-700"
                    }
                  >
                    {pending && (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    )}
                    {pending ? "Sending…" : "Send feedback"}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setShowForm(false)}
                    className={
                      PDF_BUTTON + " text-slate-600 hover:bg-slate-100"
                    }
                  >
                    Cancel feedback
                  </button>
                </div>
                <p
                  id={id + "-privacy"}
                  className="text-xs leading-5 text-slate-500 md:text-sm"
                >
                  Only your feedback is sent. Please leave document contents out
                  of your message.
                </p>
              </form>
            )}
          </>
        )}
      </section>
    </footer>
  );
}
