import { useState } from "react";
import PropTypes from "prop-types";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { pageFrame } from "../layout/pageFrame";
import { focus } from "../navigation/ui";

export function AccountPage({ title, description, route, aside, children }) {
  return (
    <main className={pageFrame + " py-5 font-us27 text-us27-ink [overflow-wrap:anywhere] sm:py-10 lg:py-12"}>
      <Helmet>
        <title>{title + " | UnderSigned"}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={"https://undersigned.in/" + route} />
      </Helmet>
      <div className={"mx-auto grid min-w-0 items-center gap-5 sm:rounded-3xl sm:bg-white sm:shadow-lg sm:shadow-indigo-950/5 sm:ring-1 sm:ring-slate-200 lg:gap-0 " +
        (aside ? "max-w-6xl lg:grid-cols-[1fr_1.12fr]" : "max-w-lg")}>
        {aside}
        <div className="min-w-0 sm:p-8 lg:px-10 lg:py-9 xl:px-12">{children}</div>
      </div>
    </main>
  );
}

AccountPage.propTypes = {
  title: PropTypes.string.isRequired, description: PropTypes.string.isRequired, route: PropTypes.string.isRequired,
  aside: PropTypes.node, children: PropTypes.node.isRequired,
};

export function AccountHeading({ title, children }) {
  return <header className="mb-3 sm:mb-5">
    <h1 className="text-2xl font-bold tracking-tight text-us27-brand sm:text-3xl">{title}</h1>
    <div className="mt-1 text-sm leading-6 text-us27-muted sm:text-base">{children}</div>
  </header>;
}
AccountHeading.propTypes = { title: PropTypes.string.isRequired, children: PropTypes.node };

export function AccountField({ name, label, icon: Icon, hint, error, type = "text", ...input }) {
  const [visible, setVisible] = useState(false);
  const secret = type === "password";
  const Toggle = visible ? EyeOff : Eye;
  const id = "account-" + name;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-us27-brand">{label}</label>
      <div className="relative">
        <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-slate-500" />
        <input {...input} id={id} name={name} type={secret && visible ? "text" : type} required
          aria-invalid={Boolean(error)} aria-describedby={error || hint ? id + "-help" : undefined}
          className={"min-h-12 w-full min-w-0 rounded-xl border bg-white py-2 pl-10 text-base placeholder:text-sm sm:placeholder:text-base placeholder:text-slate-500 text-slate-950 outline-none focus:ring-2 focus:ring-us27-brand/20 disabled:bg-slate-50 " +
            (secret ? "pr-12 " : "pr-3 ") + (error ? "border-rose-600" : "border-slate-300 focus:border-us27-brand")} />
        {secret && <button type="button" aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(value => !value)}
          className={"absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-us27-brand hover:bg-slate-50 " + focus}>
          <Toggle aria-hidden="true" className="size-[18px]" />
        </button>}
      </div>
      {(error || hint) && <p id={id + "-help"} className={"mt-1 text-sm leading-5 " + (error ? "text-rose-800" : "text-us27-muted")}>{error || hint}</p>}
    </div>
  );
}

AccountField.propTypes = {
  name: PropTypes.string.isRequired, label: PropTypes.string.isRequired, type: PropTypes.string,
  icon: PropTypes.elementType.isRequired, hint: PropTypes.string, error: PropTypes.string,
};

export function SubmitAction({ busy, children, pending }) {
  return <button type="submit" disabled={busy} aria-busy={busy}
    className={"inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-us27-brand px-4 py-2 font-semibold text-white hover:bg-us27-brand/90 disabled:opacity-60 " + focus}>
    {busy ? pending : children}
    {busy ? <LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" /> : <ArrowRight aria-hidden="true" className="size-5 text-us27-accent" />}
  </button>;
}
SubmitAction.propTypes = { busy: PropTypes.bool.isRequired, children: PropTypes.node.isRequired, pending: PropTypes.string.isRequired };

export function FormError({ message }) {
  return message ? <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm leading-6 text-rose-900">{message}</p> : null;
}
FormError.propTypes = { message: PropTypes.string };
