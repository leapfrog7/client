import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ChartNoAxesColumnIncreasing, ClipboardPenLine, FileText, ListRestart, LoaderCircle, Redo2, RotateCcw } from "lucide-react";
import { focus } from "../../../../components/navigation/ui";

const base = "min-h-11 min-w-0 w-24 flex-wrap items-center justify-center gap-1 rounded-md py-1 text-center text-sm font-semibold leading-tight no-underline [overflow-wrap:anywhere] motion-safe:transition-colors md:w-auto md:flex-nowrap " + focus;
const styles = {
  primary: "bg-us27-brand text-white hover:bg-us27-brand/90",
  secondary: "bg-us27-brand/5 text-us27-brand hover:bg-us27-brand/10",
  reset: "bg-rose-50 text-rose-800 enabled:hover:bg-rose-100",
  idle: "hidden md:inline-flex cursor-not-allowed bg-slate-50 text-slate-500",
};

function PaperAction({ label, name, icon: Icon, tone, busy, locked, onClick, to, reason, dialog }) {
  const enabled = !!(to || onClick);
  const className = base + " " + (enabled ? "inline-flex " + styles[tone] : styles.idle);
  const content = (
    <>
      {busy ? <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" /> :
        <Icon size={16} aria-hidden="true" className="shrink-0" />}
      <span>{label}{name.startsWith(label + " paper") && <span className="sr-only"> paper</span>}{label === "Review" && <span className="sr-only"> result</span>}</span>
    </>
  );
  if (to) return <Link to={to} aria-label={name} className={className}>{content}</Link>;
  return (
    <button type="button" disabled={!enabled || busy || locked} onClick={onClick} aria-label={name}
      aria-busy={busy || undefined} aria-haspopup={dialog ? "dialog" : undefined}
      title={!enabled ? reason : undefined} className={className}>
      {content}
    </button>
  );
}

PaperAction.propTypes = {
  label: PropTypes.string.isRequired, name: PropTypes.string.isRequired, icon: PropTypes.elementType.isRequired,
  tone: PropTypes.string.isRequired, busy: PropTypes.bool, locked: PropTypes.bool, onClick: PropTypes.func, to: PropTypes.string,
  reason: PropTypes.string, dialog: PropTypes.bool,
};

// Only inapplicable actions collapse on phones. A temporary request lock preserves the row layout.
export default function PaperActions({ paper, suffix, onOpen, opening, locked, resultPath, onReview, onPerformance, onReset, resetting }) {
  const active = paper.sessionStatus === "in_progress";
  const completed = !!paper.hasLatestResult;
  const available = !active && !paper.isHidden;
  const dashboard = !!onPerformance;
  const review = dashboard ? "Review result" : "Last score";
  const reviewFirst = dashboard && completed && !active;
  const choices = [
    ["Start", ClipboardPenLine, available && !completed, "For a paper you haven’t started."],
    ["Resume", Redo2, active, "Requires an unfinished attempt."],
    ["Retake", ListRestart, available && completed, "Requires a submitted paper with no attempt in progress."],
  ];
  return (
    <div role="group" aria-label={"Paper actions" + suffix}
      className={"flex min-w-0 max-w-full gap-1.5 md:grid md:w-full md:grid-cols-5 md:gap-2 lg:w-[32rem] xl:w-[36rem] " + (dashboard ? "" : "max-md:ml-auto")}>
      {choices.map(([label, Icon, applicable, reason]) => (
        <PaperAction key={label} label={label} name={label + " paper" + suffix} icon={Icon}
          tone={reviewFirst ? "secondary" : "primary"} busy={applicable && opening} reason={paper.isHidden && !applicable ? "Paper unavailable." : reason}
          locked={locked} onClick={applicable ? onOpen : undefined} />
      ))}
      <PaperAction label={dashboard ? "Review" : "Score"} name={review + suffix} icon={FileText}
        tone={reviewFirst ? "primary" : "secondary"} reason="Available after submission."
        to={completed ? resultPath : undefined} onClick={completed ? onReview : undefined} />
      {dashboard ? (
        <PaperAction label="Stats" name={"Performance stats" + suffix} icon={ChartNoAxesColumnIncreasing}
          tone="secondary" dialog reason="Available after submission." onClick={completed ? onPerformance : undefined} />
      ) : (
        <PaperAction label="Reset" name={"Reset attempt" + suffix} icon={RotateCcw}
          tone="reset" busy={resetting} reason="Only available for an unfinished attempt on an available paper."
          onClick={active && !paper.isHidden ? onReset : undefined} />
      )}
      {(opening || resetting) && <span className="sr-only" role="status">{resetting ? "Resetting attempt" : "Opening paper"}{suffix}</span>}
    </div>
  );
}

PaperActions.propTypes = {
  paper: PropTypes.object.isRequired, suffix: PropTypes.string.isRequired, onOpen: PropTypes.func.isRequired,
  opening: PropTypes.bool, locked: PropTypes.bool, resultPath: PropTypes.string, onReview: PropTypes.func,
  onPerformance: PropTypes.func, onReset: PropTypes.func, resetting: PropTypes.bool,
};
