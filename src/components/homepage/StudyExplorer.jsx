import { useRef, useState } from "react";
import { ChevronDown, FileText, ListFilter } from "lucide-react";
import PropTypes from "prop-types";
import { subjects } from "./subjects";
import { ProductIcon } from "./ProductIcons";
import { DestinationLink, focus } from "./ui";

const paperIcon = id => ({ "paper-i": "book", "paper-ii": "layers", pyqs: "paper" })[id];

function SubjectLinks({ items }) {
  return (
    <ul className={items[0]?.description ? "grid gap-2 sm:grid-cols-2" : "grid min-[380px]:grid-cols-2 gap-x-3 sm:grid-cols-3 sm:gap-x-4 xl:grid-cols-4"}>
      {items.map(item => {
        const Icon = item.icon ?? (item.id === "full-papers" ? FileText : ListFilter);
        const target = item.path ? item : { label: item.label, path: item.submenu[0].path };
        return (
          <li key={item.id} className="min-w-0">
            <DestinationLink item={target} className={"flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-md px-2 py-2 text-sm leading-5 text-us27-brand hover:bg-us27-brand/5 [overflow-wrap:anywhere] sm:text-base " + focus}>
              <Icon aria-hidden="true" className="size-4 shrink-0 text-us27-muted" />
              <span className="min-w-0 grow">
                <span className={item.description ? "font-semibold" : undefined}>{item.label}</span>
                {item.description && <span className="mt-1 block text-sm text-us27-muted">{item.description}</span>}
              </span>
              <ProductIcon name="next" className="hidden h-4 w-4 lg:block" />
            </DestinationLink>
          </li>
        );
      })}
    </ul>
  );
}

SubjectLinks.propTypes = { items: PropTypes.arrayOf(PropTypes.object).isRequired };

export default function StudyExplorer() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);

  function handleTabKey(event) {
    const next = {
      ArrowLeft: (selected + subjects.length - 1) % subjects.length,
      ArrowRight: (selected + 1) % subjects.length,
      Home: 0,
      End: subjects.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="min-w-0" data-study-explorer>
      <div className="space-y-2 sm:hidden">
        {subjects.map(paper => (
          <details key={paper.id} name="homepage-study-papers" className="group rounded-xl bg-slate-50">
            <summary className={"flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl px-3 py-2.5 text-us27-brand group-open:bg-us27-brand/5 [&::-webkit-details-marker]:hidden " + focus}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-yellow-100">
                <ProductIcon name={paperIcon(paper.id)} className="h-4 w-4" />
              </span>
              <span className="min-w-0 grow font-semibold">{paper.label}</span>
              {paper.id !== "pyqs" && <span className="text-sm text-us27-muted">{paper.submenu.length} subjects</span>}
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
            </summary>
            <div className="px-2 pb-2 pt-1">
              <SubjectLinks items={paper.submenu} />
            </div>
          </details>
        ))}
      </div>

      <div className="hidden rounded-xl bg-slate-50 px-5 py-4 sm:block">
        <div role="tablist" aria-label="Explore examination subjects" className="grid grid-cols-[1fr_1fr_1.5fr] gap-2 lg:grid-cols-3">
          {subjects.map((paper, index) => (
            <button key={paper.id} type="button" role="tab" ref={node => { tabs.current[index] = node; }}
              id={"study-tab-" + paper.id} aria-controls={"study-panel-" + paper.id}
              aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
              onClick={() => setSelected(index)} onKeyDown={handleTabKey}
              className={"inline-flex min-h-11 min-w-0 justify-center items-center gap-2 rounded-lg px-2 py-2 font-semibold " +
                focus + (selected === index ? " bg-us27-brand text-white" : " text-us27-brand hover:bg-white")}>
              <ProductIcon name={paperIcon(paper.id)} /> <span className="min-w-0 [overflow-wrap:anywhere]">{paper.label}</span>
              {paper.id !== "pyqs" && <span className={"hidden text-sm font-normal lg:inline " + (selected === index ? "text-white/90" : "text-us27-muted")}>
                {paper.submenu.length} subjects
              </span>}
            </button>
          ))}
        </div>
        {subjects.map((paper, index) => (
          <div key={paper.id} id={"study-panel-" + paper.id} role="tabpanel" aria-labelledby={"study-tab-" + paper.id}
            hidden={selected !== index} className="mt-3 min-w-0">
            <SubjectLinks items={paper.submenu} />
          </div>
        ))}
      </div>

    </div>
  );
}
