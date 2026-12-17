import PropTypes from "prop-types";
import Loading from "../Loading";

export default function LoadingState({ message = "Loading…", description }) {
  return (
    <div>
      <Loading label={message} />
      {description && <p className="text-center text-sm text-us27-muted">{description}</p>}
    </div>
  );
}

LoadingState.propTypes = { message: PropTypes.string, description: PropTypes.string };
