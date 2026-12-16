import { TriangleAlert } from "lucide-react";
import { useRef } from "react";
import PropTypes from "prop-types";
import ResponsiveDialog from "../common/ResponsiveDialog";
import { HomeButton } from "../homepage/HomeControls";
import { resetProgressScope } from "./useResetTopicProgress";

export default function ResetTopicProgressDialog({ topicTitle, onCancel, onConfirm }) {
  const cancelButton = useRef(null);

  return (
    <ResponsiveDialog title="Reset topic progress?" description={topicTitle}
      icon={<TriangleAlert className="size-5 text-rose-800" />} initialFocusRef={cancelButton} onClose={onCancel}>
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-us27-ink sm:text-base">{resetProgressScope}</p>
        <p className="rounded-md bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-900">This cannot be undone.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <HomeButton ref={cancelButton} onClick={onCancel}>Cancel</HomeButton>
          <HomeButton variant="primary" className="!border-rose-800 !bg-rose-800 hover:!bg-rose-900" onClick={onConfirm}>
            Reset progress
          </HomeButton>
        </div>
      </div>
    </ResponsiveDialog>
  );
}

ResetTopicProgressDialog.propTypes = {
  topicTitle: PropTypes.string.isRequired, onCancel: PropTypes.func.isRequired, onConfirm: PropTypes.func.isRequired,
};
