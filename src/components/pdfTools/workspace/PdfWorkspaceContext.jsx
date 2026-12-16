import {
  resetSubmissionSource,
  assertSubmissionSources,
} from "../../../util/pdfTools/pdfSubmission";
import { selectedDocuments } from "./pdfWorkspaceState";
import { canTransfer } from "../../../util/pdfTools/pdfPhase3";
import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import PropTypes from "prop-types";
import {
  freshWorkspace,
  workspaceReducer,
  operationPayload,
  residentFiles,
  generatedDocument,
} from "./pdfWorkspaceState";
import {
  PDF_LIMITS,
  inputError,
  validateFiles,
  makeId,
  baseName,
  pdfError,
  isCancelled,
} from "../../../util/pdfTools/pdfRuntime";
import {
  inspectDocuments,
  runDocumentJob,
} from "../../../util/pdfTools/engine/pdfWorkerClient";
import { clearPdfPreviewCache } from "../../../util/pdfTools/pdfPreviewService";

import { PdfWorkspaceContext } from "./pdfWorkspaceHooks";
export function PdfWorkspaceProvider({ children, activeTool, onSelectTool }) {
  const [state, dispatch] = useReducer(
      workspaceReducer,
      undefined,
      freshWorkspace,
    ),
    snapshot = useRef(state),
    running = useRef(null),
    mounted = useRef(true);
  snapshot.current = state;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      running.current?.controller.abort();
      running.current = null;
      clearPdfPreviewCache();
    };
  }, []);
  const error = useCallback(
    (tool, message) => dispatch({ type: "error", tool, message }),
    [],
  );
  const execute = useCallback(
    async (tool, kind, operation) => {
      if (running.current) return false;
      const task = {
        id: makeId(),
        controller: new AbortController(),
        tool,
        kind,
      };
      running.current = task;
      dispatch({
        type: "job",
        tool,
        kind,
        job: {
          id: task.id,
          tool,
          kind,
          stage: kind === "load" ? "Reading files" : "Preparing",
          percent: null,
        },
      });
      clearPdfPreviewCache();
      const options = {
        signal: task.controller.signal,
        onProgress: (progress) => {
          if (mounted.current && running.current === task)
            dispatch({ type: "progress", id: task.id, progress });
        },
      };
      try {
        const result = await operation(options);
        if (
          !mounted.current ||
          running.current !== task ||
          task.controller.signal.aborted
        )
          return false;
        if (result) dispatch({ type: "finish", id: task.id, result });
        return true;
      } catch (e) {
        if (mounted.current && running.current === task && !isCancelled(e)) {
          if (kind === "archive")
            dispatch({
              type: "archiveError",
              message: pdfError(
                e,
                "The ZIP could not be created. Try fewer files.",
              ),
            });
          else
            error(
              tool,
              pdfError(
                e,
                "This operation could not finish. Your source files are unchanged.",
              ),
            );
        }
        return false;
      } finally {
        if (running.current === task) {
          running.current = null;
          if (mounted.current) dispatch({ type: "finish", id: task.id });
        }
      }
    },
    [error],
  );
  const cancel = useCallback(() => {
    const task = running.current;
    if (!task) return;
    task.controller.abort();
    running.current = null;
    dispatch({ type: "finish", id: task.id });
    if (task.kind === "archive")
      dispatch({
        type: "archiveError",
        message: "ZIP creation cancelled. Your result files are unchanged.",
      });
    else
      error(
        task.tool,
        "Cancelled. Your source files and settings are unchanged.",
      );
  }, [error]);
  const change = useCallback((tool, patch, viewOnly = false) => {
    if (running.current) return;
    const old = snapshot.current.tools[tool];
    if (tool === "submit" && patch.ids !== undefined)
      patch = { ...patch, ...resetSubmissionSource() };
    if (patch.fileId !== undefined && patch.fileId !== old.fileId) {
      if (tool === "rotate")
        patch = { ...patch, rotations: {}, bulk: 0, page: 1 };
      if (tool === "compress") patch = { ...patch, ack: false };
      if (tool === "organize")
        patch = { ...patch, pages: null, selected: [], history: [] };
    }
    dispatch({ type: "config", tool, patch, viewOnly });
  }, []);
  const addFiles = useCallback(
    async (tool, filesLike) => {
      if (running.current) return;
      const files = Array.from(filesLike || []),
        current = snapshot.current;
      try {
        validateFiles(files, residentFiles(current));
        if (current.documents.length + files.length > PDF_LIMITS.files)
          throw inputError(
            "Keep up to 30 files in this workspace. Remove unused files first.",
          );
      } catch (e) {
        error(tool, pdfError(e, "Choose readable files."));
        return;
      }
      await execute(tool, "load", async (options) => {
        const { metadata } = await inspectDocuments(
          files,
          tool === "images" ? "image" : "pdf",
          options,
        );
        if (options.signal.aborted) return;
        dispatch({
          type: "add",
          tool,
          documents: metadata.map((meta, i) => ({
            id: makeId(),
            file: files[i],
            ...meta,
          })),
        });
      });
    },
    [error, execute],
  );
  const process = useCallback(
    async (tool) => {
      if (running.current) return;
      const current = snapshot.current;
      let payload;
      try {
        payload = operationPayload(current, tool);
      } catch (e) {
        error(tool, pdfError(e, "Choose a document first."));
        return;
      }
      await execute(tool, "process", async (options) => {
        const raw = await runDocumentJob(tool, payload, options);
        if (options.signal.aborted) return;
        const files = raw.files.map((entry) => {
          const file =
            entry.useInputIndex !== undefined
              ? payload.files[entry.useInputIndex]
              : new File([entry.bytes], entry.name, {
                  type: entry.mimeType || "application/pdf",
                });
          const meta = { ...entry };
          delete meta.bytes;
          return { ...meta, file };
        });
        const finishedState =
          tool === "submit"
            ? {
                ...current,
                tools: {
                  ...current.tools,
                  submit: { ...current.tools.submit, draft: null },
                },
              }
            : current;
        const resident = residentFiles({ ...finishedState, result: null });
        if (
          new Set([...resident, ...files.map((entry) => entry.file)]).size >
          PDF_LIMITS.files + 1000
        )
          throw inputError("The result contains too many files.");
        if (
          [
            ...new Set([...resident, ...files.map((entry) => entry.file)]),
          ].reduce((total, file) => total + file.size, 0) >
          PDF_LIMITS.residentBytes
        )
          throw inputError(
            "The result would exceed this workspace’s 100 MB memory budget. Remove unused files and retry.",
          );
        if (tool === "submit")
          dispatch({
            type: "config",
            tool,
            viewOnly: true,
            patch: { draft: null, step: "review" },
          });
        return {
          ...raw,
          files,
          tool,
          id: makeId(),
          revision: current.tools[tool].rev,
        };
      });
    },
    [error, execute],
  );
  const prepareSubmission = useCallback(async () => {
    if (running.current) return;
    const current = snapshot.current,
      docs = selectedDocuments(current, "submit");
    try {
      assertSubmissionSources(docs);
    } catch (e) {
      error("submit", pdfError(e, "Choose PDFs first."));
      return;
    }
    dispatch({
      type: "config",
      tool: "submit",
      viewOnly: true,
      patch: { step: "files" },
    });
    await execute("submit", "draft", async (options) => {
      let file = docs[0].file,
        count = docs.reduce((n, d) => n + d.count, 0);
      if (docs.length > 1) {
        const raw = await runDocumentJob(
          "merge",
          { files: docs.map((d) => d.file), options: {} },
          options,
        );
        if (options.signal.aborted) return;
        file = new File(
          [raw.files[0].bytes],
          baseName(docs[0].file.name) + "-submission.pdf",
          {
            type: "application/pdf",
          },
        );
        count = raw.files[0].count;
      }
      if (options.signal.aborted) return;
      const resident = residentFiles({
        ...current,
        result: null,
        tools: {
          ...current.tools,
          submit: { ...current.tools.submit, draft: null },
        },
      });
      validateFiles([file], resident);
      dispatch({
        type: "config",
        tool: "submit",
        viewOnly: true,
        patch: {
          draft: {
            id: "submission-" + docs.map((doc) => doc.id).join("-"),
            file,
            kind: "pdf",
            count,
          },
          preparedCount: count,
          step: "arrange",
        },
      });
    });
  }, [error, execute]);
  const transfer = useCallback(
    (resultFile, tool) => {
      if (running.current) return;
      try {
        if (!canTransfer(resultFile, tool))
          throw inputError("Choose a tool compatible with this result file.");
        const current = snapshot.current,
          existing = current.documents.find(
            (doc) => doc.file === resultFile.file,
          ),
          doc = existing || generatedDocument(resultFile);
        validateFiles([doc.file], residentFiles(current));
        if (!existing && current.documents.length >= PDF_LIMITS.files)
          throw inputError(
            "Remove an unused file from the workspace before continuing.",
          );
        dispatch({ type: "add", tool, documents: [doc] });
        onSelectTool(tool);
      } catch (e) {
        error(
          activeTool,
          pdfError(e, "This file could not be passed to another tool."),
        );
      }
    },
    [activeTool, error, onSelectTool],
  );
  const archive = useCallback(async () => {
    const current = snapshot.current;
    if (running.current || !current.result || current.result.archive) return;
    await execute(current.result.tool, "archive", async (options) => {
      const raw = await runDocumentJob(
        "archive",
        { files: current.result.files.map((entry) => entry.file) },
        options,
      );
      if (options.signal.aborted) return;
      const entry = raw.files[0];
      const existing = residentFiles(current).reduce(
        (n, file) => n + file.size,
        0,
      );
      if (existing + entry.bytes.byteLength > PDF_LIMITS.residentBytes)
        throw inputError(
          "The ZIP would exceed the workspace's 100 MB budget. Export fewer pages and retry.",
        );
      return {
        ...current.result,
        archiveError: null,
        archive: {
          file: new File([entry.bytes], entry.name, { type: entry.mimeType }),
        },
      };
    });
  }, [execute]);
  const removeDocument = useCallback((id) => {
    if (!running.current) dispatch({ type: "removeDocument", id });
  }, []);
  const clear = useCallback(() => {
    if (running.current) return;
    clearPdfPreviewCache();
    dispatch({ type: "reset" });
  }, []);
  const clearResult = useCallback(() => {
    if (!running.current) dispatch({ type: "clearResult" });
  }, []);
  const value = useMemo(
    () => ({
      state,
      activeTool,
      selectTool: onSelectTool,
      busy: !!state.job,
      change,
      addFiles,
      process,
      cancel,
      transfer,
      removeDocument,
      clear,
      clearResult,
      archive,
      prepareSubmission,
      error,
    }),
    [
      state,
      activeTool,
      onSelectTool,
      change,
      addFiles,
      process,
      cancel,
      transfer,
      removeDocument,
      clear,
      clearResult,
      archive,
      prepareSubmission,
      error,
    ],
  );
  return (
    <PdfWorkspaceContext.Provider value={value}>
      {children}
    </PdfWorkspaceContext.Provider>
  );
}
PdfWorkspaceProvider.propTypes = {
  children: PropTypes.node.isRequired,
  activeTool: PropTypes.string.isRequired,
  onSelectTool: PropTypes.func.isRequired,
};
