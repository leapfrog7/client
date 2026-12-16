import { FiArrowRight, FiBookOpen, FiBriefcase } from "react-icons/fi";
import { HomeLink } from "../components/homepage/HomeControls";
import { pageFrame } from "../components/layout/pageFrame";
import Seo from "../components/Seo";

const uses = [
  {
    title: "Prepare for the Section Officers LDCE",
    description: "Practise Paper I and Paper II, work through previous-year questions and mocks, and revise Current Affairs.",
    Icon: FiBookOpen,
  },
  {
    title: "Find tools for government service",
    description: "Look up pay and healthcare information, compare pension scenarios, or use PDF, Excel and drafting tools for everyday work.",
    Icon: FiBriefcase,
  },
];

export default function About() {
  return (
    <section aria-labelledby="about-heading" className={pageFrame + " py-6 text-us27-ink sm:py-10"}>
      <Seo
        title="About UnderSigned"
        description="UnderSigned helps Section Officers LDCE aspirants prepare and Central Government employees find practical tools for government service."
        path="https://undersigned.in/about"
      />
      <div className="min-w-0 border-b border-us27-line pb-6 sm:pb-8">
        <h1 id="about-heading" className="text-2xl font-bold tracking-tight text-us27-brand [overflow-wrap:anywhere] sm:text-4xl">
          About UnderSigned
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-us27-muted sm:text-lg">
          UnderSigned helps aspirants prepare for the Section Officers LDCE and supports Central Government employees with information and tools for their work and service.
        </p>
      </div>

      <div className="grid min-w-0 gap-7 pt-6 sm:gap-8 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)] lg:gap-12">
        <div className="min-w-0 max-w-prose space-y-6">
          <section aria-labelledby="about-origin">
            <h2 id="about-origin" className="text-lg font-semibold text-us27-brand sm:text-xl">How it started</h2>
            <p className="mt-2 leading-relaxed text-us27-muted">
              While preparing for the LDCE ourselves, we found that managing printed MCQs and keeping track of revision by hand took time away from studying. We started the Leapfrog Series to make practice easier and used feedback from aspirants to improve the experience.
            </p>
          </section>
          <section aria-labelledby="about-aim">
            <h2 id="about-aim" className="text-lg font-semibold text-us27-brand sm:text-xl">Our aim</h2>
            <p className="mt-2 leading-relaxed text-us27-muted">
              We want to help officers of the Central Secretariat Service prepare for advancement, work more efficiently and make better-informed decisions throughout their service.
            </p>
          </section>
        </div>

        <section aria-labelledby="about-uses" className="min-w-0 rounded-xl bg-us27-brand/5 px-4 py-4 sm:px-5 sm:py-5">
          <h2 id="about-uses" className="text-lg font-semibold text-us27-brand sm:text-xl">What you can do</h2>
          <ul className="mt-1 divide-y divide-us27-line">
            {uses.map(({ title, description, Icon }) => (
              <li key={title} className="flex min-w-0 items-start gap-3 py-3">
                <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-us27-brand" />
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <h3 className="font-semibold text-us27-brand">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-us27-muted sm:text-base">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <nav aria-label="Explore UnderSigned" className="mt-6 flex min-w-0 flex-wrap gap-2 sm:mt-8">
        <HomeLink to="/" variant="primary" className="no-underline">
          Explore UnderSigned <FiArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </HomeLink>
        <HomeLink to="/FAQs" className="no-underline">Help &amp; FAQs</HomeLink>
      </nav>
    </section>
  );
}
