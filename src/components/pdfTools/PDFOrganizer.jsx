import { PdfToolPanel } from "./workspace/PdfControls";
import PdfPageEditor from "./PdfPageEditor";
export default function PDFOrganizer() {
  return (
    <PdfToolPanel tool="organize" actionLabel="Save organized PDF">
      <PdfPageEditor />
    </PdfToolPanel>
  );
}
