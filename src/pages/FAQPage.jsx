import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { FiChevronDown, FiMail, FiMessageCircle, FiSearch, FiX } from "react-icons/fi";
import { HomeButton, HomeLink } from "../components/homepage/HomeControls";
import { pageFrame } from "../components/layout/pageFrame";
import { navigation } from "../components/navigation/primaryNavigation";
import { action, DestinationLink, focus } from "../components/navigation/ui";
import Seo from "../components/Seo";
import faqTopics from "../data/faqContent";

const faqIds = new Set(faqTopics.flatMap(topic => topic.questions.map(question => question.id)));
const supportLinks = navigation.find(group => group.id === "about")?.submenu.filter(
  item => item.id === "email" || item.id === "whatsapp",
) ?? [];

function HelpLinks() {
  return (
    <aside aria-labelledby="faq-help" className="min-w-0 rounded-xl bg-us27-brand/5 p-4 sm:p-5">
      <h2 id="faq-help" className="text-base font-semibold text-us27-brand sm:text-lg">Need more help?</h2>
      <p className="mt-1 max-w-prose text-sm leading-relaxed text-us27-muted sm:text-base">
        Contact support for help with your account, payments or access.
      </p>
      <div className="mt-3 flex min-w-0 flex-col gap-2 min-[480px]:flex-row lg:flex-col">
        {supportLinks.map(item => {
          const Icon = item.id === "email" ? FiMail : FiMessageCircle;
          return (
            <DestinationLink
              key={item.id}
              item={item}
              className={action + " border border-us27-line bg-white text-us27-brand no-underline hover:bg-slate-50 " + focus}
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              {item.label}
            </DestinationLink>
          );
        })}
      </div>
    </aside>
  );
}

export default function FAQPage() {
  const { hash } = useLocation();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(() => new Set());
  const searchInput = useRef(null);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const groups = faqTopics.map(topic => ({
    ...topic,
    questions: topic.questions.filter(({ question, answer }) => {
      const text = (question + " " + answer).toLowerCase();
      return terms.every(term => text.includes(term));
    }),
  })).filter(topic => topic.questions.length);
  const visible = groups.flatMap(topic => topic.questions.map(question => question.id));

  useLayoutEffect(() => {
    const id = hash.slice(1);
    if (!faqIds.has(id)) return;
    setQuery("");
    setExpanded(current => new Set(current).add(id));

    const frame = window.requestAnimationFrame(() => {
      const question = document.getElementById(id);
      question?.scrollIntoView({ block: "start", behavior: "instant" });
      question?.querySelector("button")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  function toggle(id) {
    setExpanded(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function setVisibleExpanded(open) {
    setExpanded(current => {
      const next = new Set(current);
      for (const id of visible) {
        if (open) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  function clearSearch() {
    setQuery("");
    searchInput.current?.focus();
  }

  return (
    <section aria-labelledby="faq-heading" className={pageFrame + " py-6 text-us27-ink sm:py-10"}>
      <Seo
        title="FAQs"
        description="Find answers about UnderSigned study, mock tests, subscriptions and government employee tools."
        path="https://undersigned.in/FAQs"
      />
      <div className="min-w-0 border-b border-us27-line pb-5 sm:pb-6">
        <h1 id="faq-heading" className="text-2xl font-bold tracking-tight text-us27-brand [overflow-wrap:anywhere] sm:text-4xl">
          Frequently asked questions
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-us27-muted sm:text-base">
          Find answers about study, mocks, subscriptions and workplace tools.
        </p>
      </div>

      <div className="mt-5 grid min-w-0 items-start gap-6 sm:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:gap-8">
        <div className="min-w-0 space-y-5">
          <div role="search" aria-label="Frequently asked questions" className="min-w-0">
            <label htmlFor="faq-search" className="block text-sm font-semibold text-us27-brand">Search FAQs</label>
            <div className="mt-1.5 flex min-w-0 items-center rounded-lg border border-us27-line bg-white px-1 focus-within:border-us27-brand">
              <FiSearch aria-hidden="true" className="mx-2 h-4 w-4 shrink-0 text-us27-muted" />
              <input
                ref={searchInput}
                id="faq-search"
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Topic or keyword"
                className={"min-h-11 min-w-0 flex-1 rounded-md bg-transparent py-2 pr-2 text-base text-us27-ink placeholder:text-us27-muted [&::-webkit-search-cancel-button]:hidden " + focus}
              />
              {query && (
                <button type="button" onClick={clearSearch} aria-label="Clear search"
                  className={"grid h-11 w-11 shrink-0 place-items-center rounded-md text-us27-brand hover:bg-slate-100 " + focus}>
                  <FiX aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {visible.length ? (
            <>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="text-sm text-us27-muted">
                  {terms.length
                    ? visible.length + (visible.length === 1 ? " matching question" : " matching questions")
                    : visible.length + " questions"}
                </p>
                <div className="flex min-w-0 flex-wrap gap-2">
                  <HomeButton variant="text" onClick={() => setVisibleExpanded(true)}>Expand all</HomeButton>
                  <HomeButton variant="text" onClick={() => setVisibleExpanded(false)}>Collapse all</HomeButton>
                </div>
              </div>
              <div className="space-y-5 sm:space-y-6">
                {groups.map(topic => (
                  <section key={topic.id} aria-labelledby={topic.id} className="min-w-0">
                    <h2 id={topic.id} className="border-b border-us27-line pb-2 text-lg font-semibold text-us27-brand">
                      {topic.label}
                    </h2>
                    <ul className="divide-y divide-us27-line">
                      {topic.questions.map(({ id, question, answer, links }) => {
                        const open = expanded.has(id);
                        return (
                          <li key={id} id={id} className="min-w-0 scroll-mt-4">
                            <h3 className="min-w-0">
                              <button
                                type="button"
                                onClick={() => toggle(id)}
                                aria-expanded={open}
                                aria-controls={id + "-answer"}
                                className={"flex min-h-11 w-full min-w-0 items-start justify-between gap-2 rounded-md px-2 py-2.5 text-left font-semibold text-us27-brand hover:bg-slate-50 sm:gap-4 sm:px-3 " + focus}
                              >
                                <span className="min-w-0 [overflow-wrap:anywhere]">{question}</span>
                                <FiChevronDown aria-hidden="true"
                                  className={"mt-1 h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none " + (open ? "rotate-180" : "")} />
                              </button>
                            </h3>
                            <div id={id + "-answer"} hidden={!open} className="space-y-2 px-2 pb-3 sm:px-3">
                              <p className="max-w-prose text-sm leading-relaxed text-us27-muted [overflow-wrap:anywhere] sm:text-base">
                                {answer}
                              </p>
                              {links && (
                                <div className="flex min-w-0 flex-wrap gap-2">
                                  {links.map(link => (
                                    <HomeLink key={link.to} to={link.to} className="no-underline">{link.label}</HomeLink>
                                  ))}
                                </div>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-2 rounded-lg bg-slate-50 p-3.5 sm:p-4">
              <p role="status" className="font-semibold text-us27-brand">No matching questions</p>
              <p className="text-sm leading-relaxed text-us27-muted">Try a different keyword or clear the search to see every question.</p>
              <HomeButton onClick={clearSearch}>Clear search</HomeButton>
            </div>
          )}
        </div>
        <HelpLinks />
      </div>
    </section>
  );
}
