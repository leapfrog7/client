import { createContext, useContext } from "react";
import { selectedDocuments } from "./pdfWorkspaceState";
export const PdfWorkspaceContext = createContext(null);
export function usePdfWorkspace() {
  const context = useContext(PdfWorkspaceContext);
  if (!context) throw new Error("PDF workspace is missing.");
  return context;
}
export function usePdfTool(tool) {
  const workspace = usePdfWorkspace();
  return {
    ...workspace,
    config: workspace.state.tools[tool],
    documents: selectedDocuments(workspace.state, tool),
    message: workspace.state.errors[tool],
    update: (patch, viewOnly = false) =>
      workspace.change(tool, patch, viewOnly),
    run: () => workspace.process(tool),
  };
}
