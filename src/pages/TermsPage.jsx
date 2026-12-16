import { Helmet } from "react-helmet-async";
import TermsAndConditions from "../components/TermsAndConditions";
import { pageFrame } from "../components/layout/pageFrame";

export default function TermsPage() {
  return <main className={pageFrame + " py-6 sm:py-10"}>
    <Helmet><title>Terms &amp; Conditions | UnderSigned</title></Helmet>
    <article className="mx-auto max-w-3xl">
      <header className="mb-6 border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-us27-brand sm:text-4xl">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-slate-600">UnderSigned · 15 December 2026 · All dates and times use India Standard Time.</p>
      </header>
      <TermsAndConditions full />
    </article>
  </main>;
}
