import PropTypes from "prop-types";

const track = "block h-2 w-full min-w-0 appearance-none overflow-hidden rounded-full bg-slate-200 " +
  "[&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 " +
  "[&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full";

export default function QuizAccuracyBar({ value, tone = "bands" }) {
  const displayed = Math.round(value * 10) / 10;
  const fill = tone === "brand"
    ? "[&::-webkit-progress-value]:bg-us27-brand [&::-moz-progress-bar]:bg-us27-brand"
    : displayed < 40
    ? "[&::-webkit-progress-value]:bg-rose-600 [&::-moz-progress-bar]:bg-rose-600"
    : displayed < 60
      ? "[&::-webkit-progress-value]:bg-amber-600 [&::-moz-progress-bar]:bg-amber-600"
      : displayed < 80
        ? "[&::-webkit-progress-value]:bg-blue-600 [&::-moz-progress-bar]:bg-blue-600"
        : "[&::-webkit-progress-value]:bg-emerald-600 [&::-moz-progress-bar]:bg-emerald-600";

  return <progress max={100} value={value} className={track + " " + fill} aria-hidden="true" />;
}

QuizAccuracyBar.propTypes = { value: PropTypes.number.isRequired, tone: PropTypes.oneOf(["bands", "brand"]) };
