import PropTypes from "prop-types";
import { HOME_MOCKS_VISIBLE } from "./homePresentation";
import { DestinationLink, focus } from "./ui";
import { ProductIcon } from "./ProductIcons";
import { personalTools, workplaceTools, studyLinks, iconForPath } from "./homeLinks";

export function StudyEntries({ embedded = false }) {
 const Heading = embedded ? "h3" : "h2";
 return (
  <section aria-labelledby="study-entries-heading" className={embedded ? "mt-5" : "mt-9 sm:mt-12"}>
   <Heading id="study-entries-heading" className={embedded ? "sr-only" : "text-xl font-semibold text-us27-brand sm:text-2xl"}>Practice and results</Heading>
   <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
    {studyLinks.filter(item => HOME_MOCKS_VISIBLE || !item.path.startsWith("/mock-tests")).map(item=><li key={item.path} className="min-w-0"><DestinationLink item={item} className={"flex min-h-11 items-center gap-2 rounded-md py-2 text-sm font-semibold leading-6 text-us27-brand hover:bg-us27-brand/5 [overflow-wrap:anywhere] sm:text-base " + focus}>
     <ProductIcon name={iconForPath(item.path)} /><span className="min-w-0">{item.label}</span>
    </DestinationLink></li>)}
   </ul>
  </section>
 );
}
function ToolGroup({id,title,items}) {
 return <section aria-labelledby={id} className="min-w-0">
  <h3 id={id} className="text-sm font-semibold text-us27-brand sm:text-lg">{title}</h3>
  <ul className="mt-2 grid grid-cols-2 sm:mt-3 gap-x-4 gap-y-1">
   {items.map(item=><li key={item.path} className="min-w-0"><DestinationLink item={item} className={"flex min-h-11 items-center gap-2 rounded-md py-2 text-sm leading-5 text-us27-brand sm:leading-6 hover:bg-us27-brand/5 [overflow-wrap:anywhere] sm:text-base " + focus}>
    <ProductIcon name={iconForPath(item.path)} /><span className="min-w-0">{item.label}</span>
   </DestinationLink></li>)}
  </ul>
 </section>;
}
export function EmployeeTools() {
 return <section id="employee-tools" tabIndex={-1} aria-labelledby="employee-tools-heading" className={"mt-8 rounded-xl bg-slate-50 px-4 py-5 sm:mt-14 sm:px-6 sm:py-8 " + focus}>
  <h2 id="employee-tools-heading" className="[overflow-wrap:anywhere] text-xl font-bold text-us27-brand sm:text-3xl">Tools for Government employees</h2>
  <p className="mt-2 max-w-3xl text-sm leading-6 sm:text-base sm:leading-7 text-us27-muted">Pay, healthcare, pension and everyday office work.</p>
  <div className="mt-4 grid items-start gap-5 sm:mt-6 sm:gap-6 lg:grid-cols-2 lg:gap-10">
   <ToolGroup id="personal-tools-heading" title="Tools for You" items={personalTools} />
   <ToolGroup id="workplace-tools-heading" title="Workplace Tools" items={workplaceTools} />
  </div>
 </section>;
}
StudyEntries.propTypes={embedded:PropTypes.bool};
ToolGroup.propTypes={id:PropTypes.string.isRequired,title:PropTypes.string.isRequired,items:PropTypes.arrayOf(PropTypes.shape({path:PropTypes.string.isRequired,label:PropTypes.string.isRequired})).isRequired};
