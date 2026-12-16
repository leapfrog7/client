import PropTypes from "prop-types";
import { PortableText } from "@portabletext/react";
import { ListChecks } from "lucide-react";
import { FaExternalLinkAlt } from "react-icons/fa";
import { formatDate } from "../utils/formatDate";
const portableComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-sm md:text-base text-gray-800 leading-6 md:leading-7 mb-3">
        {children}
      </p>
    ),
    h3: ({ children }) => (
      <h3 className="text-base md:text-lg font-bold text-gray-900 mt-5 mb-2">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-sm md:text-base font-semibold text-gray-900 mt-4 mb-2">
        {children}
      </h4>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-gray-200 pl-4 italic text-gray-700 my-4">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc pl-5 space-y-1 text-sm md:text-base text-gray-800 mb-3">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal pl-5 space-y-1 text-sm md:text-base text-gray-800 mb-3">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="leading-6">{children}</li>,
    number: ({ children }) => <li className="leading-6">{children}</li>,
  },
  marks: {
    link: ({ value, children }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noreferrer"
        className="text-blue-700 font-semibold underline underline-offset-2 hover:text-blue-800"
      >
        {children}
      </a>
    ),
  },
};

export default function ReaderContent({ item, titleId, children }) {
  const takeaways = Array.isArray(item.examTakeaways)
    ? item.examTakeaways.filter(value => typeof value === "string" && value.trim()).slice(0, 4)
    : [];
  return (
    <article className="min-w-0">
      <h2
        id={titleId}
        tabIndex={-1}
        className="study-copy study-title outline-none mb-1 break-words text-lg font-bold leading-7 text-slate-900 [overflow-wrap:anywhere] sm:text-2xl"
      >
        {item.title}
      </h2>
      <div className="mb-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5 text-slate-600 sm:mb-4">
        <span>
          {item.type === "GOVT_SCHEME" || item.type === "GovtScheme"
            ? "Govt Scheme"
            : item.type === "MISC"
              ? "Misc"
              : item.type || "Misc"}
        </span>
        {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
        {item.priority === "HIGH" && (
          <span className="font-semibold text-amber-800">High priority</span>
        )}
        {children}
      </div>
      {takeaways.length > 0 && (
        <aside aria-label="Exam takeaways" className="mb-5 min-w-0 rounded-lg border-l-2 border-us27-accent bg-us27-accent/15 px-3 py-3 sm:px-4">
          <h3 className="mb-1.5 flex min-w-0 items-center gap-2 text-sm font-semibold text-us27-brand sm:text-base">
            <ListChecks size={17} className="shrink-0" aria-hidden="true" /> Exam takeaways
          </h3>
          <ul className="study-copy list-disc space-y-1 pl-5 text-sm leading-6 text-us27-ink [overflow-wrap:anywhere] sm:text-base">
            {takeaways.map((point, index) => <li key={index}>{point.trim()}</li>)}
          </ul>
        </aside>
      )}
      {Array.isArray(item.content) && item.content.length ? (
        <div className="study-rich prose prose-sm max-w-none sm:prose-base">
          <PortableText value={item.content} components={portableComponents} />
        </div>
      ) : (
        <>
          <h3 className="mb-2 text-sm font-bold">Key Points</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
            {(item.keyPoints || []).map((point, index) => (
              <li className="study-copy" key={index}>
                {point}
              </li>
            ))}
          </ul>
        </>
      )}
      {!!item.sources?.length && (
        <details className="mt-5 border-t border-slate-200 text-sm">
          <summary className="min-h-11 cursor-pointer py-3 font-medium text-slate-600">
            Sources ({item.sources.length})
          </summary>
          <div className="space-y-1 pb-2">
            {item.sources.map((source, index) => {
              const url = typeof source === "string" ? source : source?.url;
              return url ? (
                <a
                  key={index}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-lg px-2 text-sm text-indigo-700 underline decoration-indigo-200 [overflow-wrap:anywhere] hover:bg-indigo-50"
                >
                  <span className="min-w-0">{url}</span>
                  <FaExternalLinkAlt
                    aria-hidden="true"
                    className="shrink-0 text-xs"
                  />
                </a>
              ) : null;
            })}
          </div>
        </details>
      )}
    </article>
  );
}
ReaderContent.propTypes = {
  item: PropTypes.object.isRequired,
  titleId: PropTypes.string.isRequired,
  children: PropTypes.node,
};
