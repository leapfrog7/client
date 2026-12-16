import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Timer } from "lucide-react";
import { focus } from "../navigation/ui";

// Presentation only: eligibility, publication and dates come from the existing public mock reader.
export default function MockInlineNotice({active,scheduled,dateLabel}) {
 return <aside aria-label="Mock-test notice" className={"mt-5 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3 " + (active ? "bg-amber-50" : "bg-slate-50")}>
  <div className="flex min-w-0 items-start gap-2">
   <Timer size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-us27-brand" />
   <div className="min-w-0">
    <p className="text-sm font-semibold leading-6 text-us27-brand sm:text-base">{active ? "A free mock test is open" : scheduled ? "Next scheduled mock test" : "Next announced mock test"}</p>
    <p className="text-sm leading-6 text-us27-muted">{active ? "Closes " : "Opens "}{dateLabel}.{scheduled ? " Check availability on the mock-test page." : " Free for everyone."}</p>
   </div>
  </div>
  <div className="flex min-w-0 flex-wrap gap-x-5 gap-y-1">
   <Link to="/mock-tests" className={"inline-flex min-h-11 items-center rounded-md py-2 text-sm font-semibold text-us27-brand hover:underline " + focus}>{active ? "Take mock test" : "View mock tests"}</Link>
   <Link to="/mock-tests/results" className={"inline-flex min-h-11 items-center rounded-md py-2 text-sm font-semibold text-us27-brand hover:underline " + focus}>View my results</Link>
  </div>
 </aside>;
}
MockInlineNotice.propTypes={active:PropTypes.bool.isRequired,scheduled:PropTypes.bool.isRequired,dateLabel:PropTypes.string.isRequired};
