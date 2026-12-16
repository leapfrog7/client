import { useId } from "react";
import PropTypes from "prop-types";

export default function Question({ question, options, onSelectOption, selectedOption, headingRef }) {
  const id = useId();
  const selected = options.indexOf(selectedOption);

  return (
    <div className="min-w-0">
      <h2 id={id} ref={headingRef} tabIndex={headingRef ? -1 : undefined}
        className="study-copy scroll-mt-28 whitespace-pre-line text-base font-semibold leading-relaxed text-us27-ink [overflow-wrap:anywhere] sm:text-lg">
        {question}
      </h2>
      <div role="radiogroup" aria-labelledby={id} className="mt-4 grid gap-2">
        {options.map((option, index) => (
          <label key={index} className="relative block min-w-0 cursor-pointer has-[:disabled]:cursor-not-allowed">
            <input type="radio" name={id + "-choice"} checked={selected === index}
              className="peer sr-only" onChange={() => onSelectOption(option)} />
            <span className="flex min-h-11 min-w-0 items-start gap-2.5 rounded-lg border border-us27-line bg-white px-3 py-2.5 text-us27-ink transition-colors motion-reduce:transition-none peer-checked:border-us27-brand/70 peer-checked:bg-us27-brand/5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-us27-brand peer-disabled:opacity-70 hover:bg-slate-50">
              <span aria-hidden="true" className={"grid h-6 min-w-6 shrink-0 place-items-center rounded-full border px-1 text-xs font-semibold " +
                (selected === index ? "border-us27-brand bg-us27-brand text-white" : "border-us27-line text-us27-muted")}>
                {String.fromCharCode(65 + index)}
              </span>
              <span className="study-copy min-w-0 flex-1 whitespace-pre-line text-sm leading-relaxed [overflow-wrap:anywhere] sm:text-base">{option}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

Question.propTypes = {
  question: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSelectOption: PropTypes.func.isRequired,
  selectedOption: PropTypes.string,
  headingRef: PropTypes.object,
};
