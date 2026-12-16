import { Link } from "react-router-dom";
import { darkFocus } from "./navigation/ui";
export default function Logo() {
  return (
    <Link
      to="/"
      aria-label="UnderSigned home"
      className={
        "inline-flex min-h-11 min-w-0 items-center gap-1 sm:gap-2 " + darkFocus
      }
    >
      <img
        src="/logo.png"
        alt=""
        width={36}
        height={36}
        className="h-9 w-9 shrink-0 object-contain"
      />
      <span className="text-base font-bold sm:text-xl">UnderSigned</span>
    </Link>
  );
}
