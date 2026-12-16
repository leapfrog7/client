import { ArrowRight, CalendarClock, ClipboardPenLine, UserRound } from "lucide-react";
import PropTypes from "prop-types";
import TrialCountdown from "../TrialCountdown";
import { HomeLink } from "../homepage/HomeControls";
import { settingsDate } from "../../pages/settings/accountPresentation";

export default function StudyOverviewHeader({ name, status, trialEndsAt, resumeTopic }) {
  return (
    <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 motion-safe:animate-fade-in motion-safe:[animation-duration:220ms]">
      <div className="flex min-w-0 flex-1 basis-52 items-start gap-3 sm:items-center sm:gap-4">
        <span aria-hidden="true" className="grid size-[44px] shrink-0 place-items-center rounded-xl bg-us27-brand/5 text-us27-brand sm:size-[52px]">
          <UserRound size={22} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight tracking-tight text-us27-brand [overflow-wrap:anywhere] sm:text-3xl">
            {name ? "Welcome back, " + name : "Your dashboard"}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-us27-muted sm:text-sm">
            <p className="font-medium">{status}</p>
            {trialEndsAt && (
              <p className="inline-flex flex-wrap items-center gap-x-1.5">
                <CalendarClock size={15} className="shrink-0" aria-hidden="true" />
                <span>Ends {settingsDate(trialEndsAt)}</span>
                <span aria-hidden="true">·</span>
                <TrialCountdown expiresAt={trialEndsAt} />
              </p>
            )}
          </div>
        </div>
      </div>
      {resumeTopic && (
        <HomeLink to={resumeTopic.path} variant="primary" className="group !gap-2.5 !px-3 !text-left !text-sm !no-underline sm:max-w-[20rem]">
          <ClipboardPenLine size={17} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 leading-tight">
            Resume quiz
            <span className="mt-0.5 block text-xs font-normal text-white/90">{resumeTopic.title}</span>
          </span>
          <ArrowRight size={16} className="ml-1 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        </HomeLink>
      )}
    </header>
  );
}

StudyOverviewHeader.propTypes = {
  name: PropTypes.string, status: PropTypes.string.isRequired, trialEndsAt: PropTypes.string,
  resumeTopic: PropTypes.shape({ title: PropTypes.string.isRequired, path: PropTypes.string.isRequired }),
};
