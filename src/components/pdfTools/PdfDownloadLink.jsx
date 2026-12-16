import PropTypes from "prop-types";
import { usePdfObjectUrl } from "./pdfToolState";

export default function PdfDownloadLink({ blob, name, className, children }) {
  const url = usePdfObjectUrl(blob);
  return url ? (
    <a href={url} download={name} className={className}>
      {children}
    </a>
  ) : (
    <span className="text-xs text-gray-500" role="status">
      Preparing download…
    </span>
  );
}
PdfDownloadLink.propTypes = {
  blob: PropTypes.instanceOf(Blob).isRequired,
  name: PropTypes.string.isRequired,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};
