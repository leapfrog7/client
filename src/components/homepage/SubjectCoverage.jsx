import PropTypes from "prop-types";
import StudyExplorer from "./StudyExplorer";

export default function SubjectCoverage({ children }) {
  return (
    <section aria-labelledby="coverage-heading" className="mt-8 min-w-0 sm:mt-14">
      <h2 id="coverage-heading" className="text-xl font-bold text-us27-brand sm:text-3xl">Your LDCE study space</h2>
      <div className="mt-3 sm:mt-4">
        <StudyExplorer />
      </div>
      {children}
    </section>
  );
}

SubjectCoverage.propTypes = { children: PropTypes.node };
