import PropTypes from "prop-types";

export default function QuizHistoryDisclosure({ id, open, children }) {
  return (
    <div id={id} aria-hidden={!open} inert={open ? undefined : ""}
      className={"grid min-w-0 motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200 motion-safe:ease-out " +
        (open ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0")}>
      <div className="min-h-0 min-w-0 overflow-hidden">{children}</div>
    </div>
  );
}

QuizHistoryDisclosure.propTypes = {
  id: PropTypes.string,
  open: PropTypes.bool.isRequired,
  children: PropTypes.node,
};
