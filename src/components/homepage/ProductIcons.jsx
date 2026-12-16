import PropTypes from "prop-types";
import {
  BookOpen,
  ClipboardList,
  BarChart3,
  Bookmark,
  Timer,
  FileText,
  Calculator,
  Hospital,
  Table2,
  PenLine,
  Layers,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Coins,
  Search,
  GraduationCap,
  UserPlus,
  CreditCard,
  Library,
  RotateCcw,
} from "lucide-react";
const icons = {
  book: BookOpen,
  paper: ClipboardList,
  progress: BarChart3,
  bookmark: Bookmark,
  time: Timer,
  file: FileText,
  calculator: Calculator,
  hospital: Hospital,
  table: Table2,
  pen: PenLine,
  layers: Layers,
  check: CheckCircle2,
  previous: ChevronLeft,
  next: ChevronRight,
  play: Play,
  pause: Pause,
  pay: Coins,
  search: Search,
  study: GraduationCap,
  register: UserPlus,
  subscribe: CreditCard,
  library: Library,
  revise: RotateCcw,
};
export function ProductIcon({ name = "book", className = "" }) {
  const Icon = icons[name] || BookOpen;
  return (
    <Icon
      aria-hidden="true"
      focusable="false"
      size={20}
      strokeWidth={1.8}
      className={"shrink-0 " + className}
    />
  );
}

ProductIcon.propTypes = { name: PropTypes.string, className: PropTypes.string };
