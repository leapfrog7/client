import {
  freshSubmission,
  resetSubmissionSource,
  submissionOptions,
  assertSubmissionSources,
} from "../../../util/pdfTools/pdfSubmission.js";
import { resultKind } from "../../../util/pdfTools/pdfPhase3.js";
import {
  PDF_LIMITS,
  inputError,
  makeId,
  baseName,
} from "../../../util/pdfTools/pdfRuntime.js";

export const TOOLS = [
  {
    id: "merge",
    label: "Merge PDFs",
    short: "Merge",
    description: "Combine several PDFs into one, in your chosen order.",
  },
  {
    id: "compress",
    label: "Compress PDF",
    short: "Compress",
    description:
      "Try to reduce file size while keeping text readable and searchable.",
  },
  {
    id: "split",
    label: "Split PDF",
    short: "Split",
    description: "Save selected pages or split a PDF into smaller files.",
  },
  {
    id: "rotate",
    label: "Rotate PDF",
    short: "Rotate",
    description: "Turn sideways pages the right way up.",
  },
  {
    id: "images",
    label: "Images to PDF",
    short: "Images",
    description: "Combine JPG or PNG photos into a PDF.",
  },
  {
    id: "number",
    label: "Page numbers",
    short: "Number",
    description: "Add page numbers to your PDF.",
  },
  {
    id: "organize",
    label: "Organize pages",
    short: "Organize",
    description: "Reorder, remove, rotate or add blank pages.",
  },
  {
    id: "export",
    label: "PDF to images",
    short: "Export",
    description: "Save PDF pages as JPG or PNG images.",
  },
  {
    id: "watermark",
    label: "Watermark",
    short: "Stamp",
    description:
      "Add visible text such as DRAFT. This does not hide sensitive text.",
  },
  {
    id: "submit",
    label: "Combine PDF tasks",
    short: "Combine tasks",
    description:
      "Arrange, number and resize PDFs in one guided workflow. Nothing is submitted for you.",
  },
];
export const COMMON_TOOLS = [
  "merge",
  "compress",
  "split",
  "rotate",
  "images",
  "number",
];
export const normalizeTool = (id) =>
  ({ addPage: "number", ImageToPDF: "images", compressPDF: "compress" })[id] ||
  (TOOLS.some((t) => t.id === id) ? id : "merge");
export const freshWorkspace = () => ({
  documents: [],
  result: null,
  job: null,
  errors: {},
  tools: {
    merge: { ids: [], rev: 0 },
    submit: freshSubmission(),
    organize: {
      fileId: null,
      pages: null,
      selected: [],
      history: [],
      blankPaper: "match",
      rev: 0,
    },
    export: {
      fileId: null,
      range: "",
      format: "jpeg",
      dpi: "120",
      quality: "0.85",
      rev: 0,
    },
    watermark: {
      fileId: null,
      text: "DRAFT",
      size: "48",
      opacity: "0.18",
      placement: "diagonal",
      color: "gray",
      rev: 0,
    },
    split: {
      fileId: null,
      range: "",
      mode: "pages",
      size: "20",
      unit: "MB",
      rev: 0,
    },
    rotate: { fileId: null, page: 1, rotations: {}, bulk: 0, rev: 0 },
    number: {
      fileId: null,
      format: "plain",
      skipCover: false,
      start: "1",
      label: "Page",
      position: "bottom-right",
      font: "11",
      margin: "36",
      rev: 0,
    },
    images: {
      ids: [],
      paper: "A4",
      orientation: "auto",
      margin: "12",
      fit: "contain",
      background: "#ffffff",
      rev: 0,
    },
    compress: {
      fileId: null,
      mode: "preserve",
      ack: false,
      useTarget: false,
      size: "20",
      unit: "MB",
      rev: 0,
    },
  },
});
export function residentFiles(state) {
  return [
    ...new Set([
      ...state.documents.map((d) => d.file),
      ...(state.result?.files.map((r) => r.file) || []),
      ...(state.result?.archive ? [state.result.archive.file] : []),
      ...(state.tools?.submit?.draft ? [state.tools.submit.draft.file] : []),
    ]),
  ];
}
export function workspaceReducer(state, action) {
  const tool = action.tool;
  if (action.type === "archiveError")
    return {
      ...state,
      result: state.result
        ? { ...state.result, archiveError: action.message }
        : null,
    };
  if (action.type === "reset") return freshWorkspace();
  if (action.type === "error")
    return { ...state, errors: { ...state.errors, [tool]: action.message } };
  if (action.type === "job")
    return {
      ...state,
      job: action.job,
      errors: { ...state.errors, [tool]: null },
      result:
        action.kind === "process" || action.kind === "draft"
          ? null
          : action.kind === "archive" && state.result
            ? { ...state.result, archiveError: null }
            : state.result,
    };
  if (action.type === "progress")
    return state.job?.id === action.id
      ? { ...state, job: { ...state.job, ...action.progress } }
      : state;
  if (action.type === "finish") {
    if (state.job?.id !== action.id) return state;
    return { ...state, job: null, result: action.result ?? state.result };
  }
  if (action.type === "clearResult") return { ...state, result: null };
  if (action.type === "config") {
    const previous = state.tools[tool],
      next = {
        ...previous,
        ...action.patch,
        rev: action.viewOnly ? previous.rev : previous.rev + 1,
      };
    return {
      ...state,
      tools: { ...state.tools, [tool]: next },
      result:
        !action.viewOnly && state.result?.tool === tool ? null : state.result,
      errors: { ...state.errors, [tool]: null },
    };
  }
  if (action.type === "add") {
    const added = action.documents,
      previous = state.tools[tool],
      ids = added.map((d) => d.id),
      multi = tool === "merge" || tool === "images" || tool === "submit";
    const patch = multi
      ? {
          ids: [...new Set([...previous.ids, ...ids])],
          ...(tool === "submit" ? resetSubmissionSource() : {}),
        }
      : {
          fileId: ids[0],
          ...(tool === "rotate" ? { rotations: {}, bulk: 0, page: 1 } : {}),
          ...(tool === "organize"
            ? { pages: null, selected: [], history: [] }
            : {}),
          ...(tool === "compress" ? { ack: false } : {}),
        };
    const documents = [
      ...state.documents,
      ...added.filter((d) => !state.documents.some((old) => old.id === d.id)),
    ];
    if (documents.length > PDF_LIMITS.files)
      return {
        ...state,
        errors: {
          ...state.errors,
          [tool]: "Remove unused files before adding more.",
        },
      };
    const tools = {
      ...state.tools,
      [tool]: { ...previous, ...patch, rev: previous.rev + 1 },
    };
    if (added[0]?.kind === "pdf")
      for (const [id, cfg] of Object.entries(tools))
        if (!cfg.ids && !cfg.fileId && cfg.rev === 0)
          tools[id] = { ...cfg, fileId: ids[0] };
    return {
      ...state,
      documents,
      tools,
      result: state.result?.tool === tool ? null : state.result,
      errors: { ...state.errors, [tool]: null },
    };
  }
  if (action.type === "removeDocument") {
    const tools = { ...state.tools };
    let result = state.result;
    for (const [id, cfg] of Object.entries(tools)) {
      const changes = cfg.ids
        ? cfg.ids.includes(action.id)
        : cfg.fileId === action.id;
      if (changes) {
        tools[id] = {
          ...cfg,
          ...(cfg.ids
            ? { ids: cfg.ids.filter((v) => v !== action.id) }
            : { fileId: null }),
          ...(id === "submit" ? resetSubmissionSource() : {}),
          rev: cfg.rev + 1,
        };
        if (result?.tool === id) result = null;
      }
    }
    return {
      ...state,
      documents: state.documents.filter((d) => d.id !== action.id),
      tools,
      result,
    };
  }
  return state;
}
export function selectedDocuments(state, tool) {
  const cfg = state.tools[tool],
    ids = cfg.ids || [cfg.fileId];
  return ids
    .map((id) => state.documents.find((d) => d.id === id))
    .filter(Boolean);
}
export function operationPayload(state, tool) {
  const cfg = state.tools[tool],
    docs = selectedDocuments(state, tool);
  if (!docs.length)
    throw inputError(
      tool === "images" ? "Choose at least one image." : "Choose a PDF first.",
    );
  if (tool === "submit") {
    assertSubmissionSources(docs);
    return {
      files: cfg.draft ? [cfg.draft.file] : docs.map((d) => d.file),
      options: {
        ...submissionOptions(cfg, docs.length),
        outputName: baseName(docs[0].file.name) + "-submission.pdf",
      },
    };
  }
  return {
    files: docs.map((d) => d.file),
    options:
      tool === "organize"
        ? { pages: cfg.pages, blankPaper: cfg.blankPaper }
        : cfg,
  };
}
export function generatedDocument(resultFile) {
  return {
    id: makeId(),
    file: resultFile.file,
    kind: resultKind(resultFile),
    type: resultFile.mimeType || resultFile.file.type,
    width: resultFile.width,
    height: resultFile.height,
    count: resultFile.count,
  };
}
