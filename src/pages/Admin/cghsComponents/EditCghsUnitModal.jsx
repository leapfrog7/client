import PropTypes from "prop-types";
import CghsUnitEditor from "./CghsUnitEditor";
export default function EditCghsUnitModal({
  isOpen,
  onClose,
  unit,
  onUpdate,
  cities,
}) {
  return (
    <CghsUnitEditor
      key={isOpen ? "edit-" + unit?._id : "edit-closed"}
      open={isOpen}
      unit={unit}
      onClose={onClose}
      onSaved={onUpdate}
      cities={cities}
    />
  );
}
EditCghsUnitModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  unit: PropTypes.object,
  onUpdate: PropTypes.func.isRequired,
  cities: PropTypes.arrayOf(PropTypes.string).isRequired,
};
