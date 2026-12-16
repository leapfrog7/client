import { pageFrame } from "./layout/pageFrame";
import { DestinationLink, darkFocus } from "./navigation/ui";
const info = [
  ["About UnderSigned", "/about"],
  ["FAQs", "/FAQs"],
  ["Subscription", "/subscribe"],
  ["Terms & Conditions", "/terms"],
  ["Privacy Policy", "/PrivacyPolicy"],
];
const study = [
  ["Previous Year Papers", "/pages/quiz/previousYear/Exam"],
  ["Mock Tests", "/mock-tests"],
  ["Current Affairs", "/pages/current_affairs"],
  ["Resources", "/pages/public/resources"],
];
export default function Footer() {
  const render = (items) =>
    items.map(([label, path]) => (
      <li key={path}>
        <DestinationLink
          item={{ label, path }}
          className={
            "inline-flex min-h-11 min-w-0 items-center rounded-md [overflow-wrap:anywhere] py-2 text-sm text-white hover:underline " +
            darkFocus
          }
        />
      </li>
    ));
  return (
    <footer className="font-us27 border-t border-us27-brand bg-us27-brand text-white">
      <div className={pageFrame + " py-5"}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-lg font-semibold">UnderSigned</p>
            <p className="mt-1 max-w-xs text-sm leading-6 text-white">
              LDCE preparation, employee benefits and workplace tools.
            </p>
            <nav aria-label="Support">
              <ul className="mt-1 flex flex-wrap gap-x-5">
                {render([
                  ["Email support", "mailto:leapfrog.testseries@gmail.com"],
                  ["WhatsApp support", "https://wa.me/918368371597"],
                ])}
              </ul>
            </nav>
          </div>
          <nav aria-label="Information">
            <p className="text-sm font-semibold text-us27-accent">
              Help & information
            </p>
            <ul className="grid grid-cols-2 gap-x-4">{render(info)}</ul>
          </nav>
          <nav
            aria-label="Examination and reference shortcuts"
            className="sm:col-span-2 lg:col-span-1"
          >
            <p className="text-sm font-semibold text-us27-accent">
              Study & reference
            </p>
            <ul className="grid grid-cols-2 gap-x-4">{render(study)}</ul>
          </nav>
        </div>
        <p className="mt-3 border-t border-white/25 pt-3 text-sm">
          © {new Date().getFullYear()} UnderSigned
        </p>
      </div>
    </footer>
  );
}
