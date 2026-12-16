import PropTypes from "prop-types";
import { resourceMatchClass, resourceSearchPattern } from "../util/resourceText";

export default function ResourceMatch({ text, term }) {
  if (!term) return text;
  return text.split(resourceSearchPattern(term)).map((part, index) =>
    index % 2 === 0 ? part : <mark className={resourceMatchClass} key={index}>{part}</mark>
  );
}

ResourceMatch.propTypes = { text: PropTypes.string.isRequired, term: PropTypes.string.isRequired };
