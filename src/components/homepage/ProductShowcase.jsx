import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, BarChart3, BookOpen, ClipboardList, Layers, Newspaper, Timer } from "lucide-react";
import PropTypes from "prop-types";
import StudyTabList from "../navigation/StudyTabList";
import { focus } from "./ui";

const features = [
  {
    id: "paper-i",
    label: "Paper I",
    Icon: BookOpen,
    title: "Practice for LDCE Paper I topics",
    description: "Choose a subject and work through questions at your own pace. Flag questions during a quiz or bookmark them for later revision.",
    desktop: "Constitution practice with answer choices and the quiz navigator.",
    mobile: "Constitution practice in the mobile quiz workspace.",
  },
  {
    id: "paper-ii",
    label: "Paper II",
    Icon: Layers,
    title: "Practice for LDCE Paper II topics",
    description: "Practise topics such as Leave Rules, Pension Rules and GFR. Bookmark questions, analyse your previous attempts and read explanations when in doubt.",
    desktop: "Leave Rules practice with the answer and explanation revealed.",
    mobile: "Leave Rules practice and answer review on a phone.",
  },
  {
    id: "previous-years",
    label: "Previous Years",
    Icon: ClipboardList,
    title: "Learn from questions that have actually been asked.",
    description: "Work through a full previous-year paper or build a practice set by topic and exam year.",
    desktop: "Previous-year paper library organised by exam year and paper.",
    mobile: "Topic-wise PYQ selection with Paper I and Constitution selected.",
  },
  {
    id: "mock-tests",
    label: "Mock Tests",
    Icon: Timer,
    title: "Benchmark yourself before the exam.",
    description: "The standard mock has 40 questions in 30 minutes. Compare your score with other candidates on the leaderboard after the live mock closes.",
    desktop: "A timed mock in progress with the countdown and question navigator.",
    mobile: "A completed mock attempt with a score and answer breakdown.",
  },
  {
    id: "current-affairs",
    label: "Current Affairs",
    Icon: Newspaper,
    title: "Make Current Affairs easier to revise.",
    description: "Read a curated selection of Press Information Bureau (PIB) articles organised month by month. Save articles for revision and continue where you left off.",
    desktop: "A Current Affairs article open alongside the list for that month.",
    mobile: "A full-width mobile reader with bookmarks and reading controls.",
  },
  {
    id: "learning-dashboard",
    label: "Dashboard",
    Icon: BarChart3,
    title: "Track your preparation.",
    description: "Compare question coverage across both papers and use your quiz averages to decide what to revise next.",
    desktop: "The learning dashboard showing question-bank coverage and Paper I topics.",
    mobile: "Overall and per-paper progress with Paper I topic selection on a phone.",
  },
];

const mediaQuery = "(min-width: 768px)";
const desktopViewport = () => window.matchMedia(mediaQuery).matches;
function subscribeViewport(notify) {
  const media = window.matchMedia(mediaQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const idPrefix = "preparation-preview";

function Screenshot({ feature, device }) {
  const mobile = device === "mobile";
  const source = "/study-showcase/" + feature.id + "-" + device + ".webp";
  return (
    <figure className="min-w-0">
      <a href={source} target="_blank" rel="noopener" aria-label="Open full screenshot in a new tab"
        className={"block overflow-hidden rounded-xl border border-us27-line " + (mobile ? "mx-auto max-w-[390px] " : "") + focus}>
        <img src={source} alt={feature[device]} width={mobile ? 390 : 1200} height={mobile ? 720 : 680}
          loading="lazy" decoding="async" className="block h-auto w-full" />
      </a>
      <figcaption className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-us27-muted">
        <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {feature[device]} Open the image for a larger view.
      </figcaption>
    </figure>
  );
}

Screenshot.propTypes = {
  feature: PropTypes.shape({ id: PropTypes.string, desktop: PropTypes.string, mobile: PropTypes.string }).isRequired,
  device: PropTypes.oneOf(["desktop", "mobile"]).isRequired,
};

export default function ProductShowcase() {
  const [active, setActive] = useState(features[0].id);
  const desktop = useSyncExternalStore(subscribeViewport, desktopViewport, () => false);
  const device = desktop ? "desktop" : "mobile";

  return (
    <section aria-labelledby="preparation-preview-heading" className="mt-9 min-w-0 sm:mt-14">
      <h2 id="preparation-preview-heading" className="text-xl font-bold tracking-tight text-us27-brand sm:text-3xl">
        Experience a better way to prepare
      </h2>
      <p className="mb-4 mt-2 max-w-3xl text-sm leading-6 text-us27-muted sm:mb-5 sm:text-base sm:leading-7">
        Select a feature to preview the study tools. Screenshots show sample questions and progress.
      </p>

      <StudyTabList items={features} active={active} onChange={setActive} pairedArrows variant="dashboard"
        idPrefix={idPrefix} label="Preparation features" overflowLabel="preparation features" />

      {features.map(feature => {
        const selected = feature.id === active;
        return (
          <div key={feature.id} id={idPrefix + "-panel-" + feature.id} role="tabpanel"
            aria-labelledby={idPrefix + "-tab-" + feature.id} hidden={!selected}>
            {selected && (
              <div className="grid min-w-0 gap-4 pt-4 sm:gap-5 sm:pt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-7">
                <div className="min-w-0 lg:py-3">
                  <h3 className="text-lg font-semibold leading-snug text-us27-brand sm:text-2xl">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-us27-muted sm:text-base sm:leading-7">{feature.description}</p>
                  <p className="mt-2 text-sm text-us27-muted">Features vary by plan.</p>
                </div>
                <Screenshot feature={feature} device={device} />
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
