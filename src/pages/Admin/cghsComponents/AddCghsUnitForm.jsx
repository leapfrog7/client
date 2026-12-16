import PropTypes from "prop-types";
import CghsUnitEditor from "./CghsUnitEditor";
export default function AddCghsUnitForm({ isOpen, onClose, onSaved, cities }) {
  return (
    <CghsUnitEditor
      key={isOpen ? "add-open" : "add-closed"}
      open={isOpen}
      onClose={onClose}
      onSaved={onSaved}
      cities={cities}
    />
  );
}
AddCghsUnitForm.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
  cities: PropTypes.arrayOf(PropTypes.string).isRequired,
};
