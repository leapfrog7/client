import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link, useSearchParams } from "react-router-dom";
import { formatRupees, offerDraft, upgradeAmount } from "./ldceOfferDraft";
import { cycleNames, expiryText, ldceRequest, paymentLabels } from "./ldceApi";

const path = "/auth/ldce-subscription";
const button = "inline-flex min-h-11 items-center justify-center rounded-lg bg-us27-brand px-4 py-2 text-sm font-semibold text-white hover:bg-us27-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-us27-brand disabled:opacity-50";
const secondary = "inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-us27-brand hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-us27-brand disabled:opacity-50";

export default function SubscriptionCheckout({ onVerifiedRefresh }) {
  const [details, setDetails] = useState(null), [error, setError] = useState("");
  const [busy, setBusy] = useState(false), [reload, setReload] = useState(0);
  const [params] = useSearchParams();
  const offerPlan = offerDraft.plans.find(item => item.id === params.get("plan"));
  const [plan, setPlan] = useState(offerPlan?.id || ""), [acceptedTerms, setAcceptedTerms] = useState(false);
  const [reference, setReference] = useState(""), [receiptSent, setReceiptSent] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    ldceRequest("get", path, undefined, controller.signal)
      .then(setDetails)
      .catch(error => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, [reload]);

  async function update(url, payload) {
    setBusy(true);
    setError("");
    try {
      setDetails(await ldceRequest("post", path + url, { ...payload, revision: details.revision }));
      setPlan("");
      setReference("");
      setReceiptSent(false);
      setAcceptedTerms(false);
      await onVerifiedRefresh(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const order = details?.orders?.[0], grant = [...(details?.grants || [])].reverse().find(item => item.status === "active");
  const plans = details?.canUpgrade ? [{ id: "upgrade", name: "Upgrade to Complete Preparation", amount: upgradeAmount }]
    : details?.canPurchase ? offerDraft.plans : [];
  const availablePlan = plans.some(item => item.id === plan) ? plan : "";
  const awaiting = order?.status === "awaiting_proof", needsInfo = order?.status === "needs_info";
  const proofText = order ? "UnderSigned LDCE payment receipt for order " + order.id + ". I will attach my UPI receipt." : "";
  const supportUrl = "https://wa.me/918368371597?text=" + encodeURIComponent(proofText);

  return (
    <section id="plan-checkout" aria-labelledby="checkout-heading" className="min-w-0 space-y-4 rounded-xl bg-slate-50 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="checkout-heading" className="text-xl font-bold text-us27-brand">Subscription and payment</h2>
        <button type="button" disabled={busy} className={secondary} onClick={() => {
          setError(""); setReload(value => value + 1); void onVerifiedRefresh(true);
        }}>Refresh status</button>
      </div>
      {error && <p role="alert" className="text-sm leading-6 text-red-800">{error}</p>}
      {!details && !error && <p role="status" className="text-sm">Loading your subscription…</p>}
      {grant && <p className="rounded-lg bg-white p-3 text-sm leading-6">
        <strong>{grant.name}</strong><br />{cycleNames(grant.cycles)}<br />{grant.finalPaperDate ? "Access through " : "Provisional expiry "}{expiryText(grant.endsAt)}.
      </p>}
      {order && order.status !== "cancelled" && <div className="space-y-2 rounded-lg bg-white p-3 text-sm leading-6">
        <p role="status" className="font-semibold text-us27-brand">{paymentLabels[order.status]} · {formatRupees(order.offer.amount)}</p>
        <p>{order.offer.name} · {cycleNames(order.offer.cycles)}</p>
        {order.note && ["needs_info", "resolution_due", "resolved"].includes(order.status) && <p>{order.note}</p>}
        {order.status === "under_verification" && <p>Valid proof is reviewed by the end of the next working day.</p>}
        {order.status === "resolution_due" && <p>Contact support to arrange your refund or agree a credit.</p>}
        {order.resolution && <p>{order.resolution === "refunded" ? "Refund recorded" : "Agreed credit recorded"}</p>}
      </div>}
      {details && !details.offerOpen && !order && <p className="text-sm leading-6">The new plans aren’t accepting payments yet.</p>}
      {!!plans.length && (
        <form className="grid gap-3" onSubmit={event => {
          event.preventDefault();
          if (availablePlan && acceptedTerms) void update("/orders", { plan, acceptedTerms: offerDraft.version });
        }}>
          <label className="grid gap-1 text-sm font-semibold">
            Choose a plan
            <select className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" value={availablePlan} onChange={event => { setPlan(event.target.value); setAcceptedTerms(false); }} required>
              <option value="">Select a plan</option>
              {plans.map(item => <option key={item.id} value={item.id}>{item.name} · {formatRupees(item.amount)}</option>)}
            </select>
          </label>
          <label className="flex min-h-11 items-start gap-3 text-sm leading-6">
            <input className="mt-1 size-4" type="checkbox" required checked={acceptedTerms} onChange={event => setAcceptedTerms(event.target.checked)} />
            <span>I accept the <a className="font-semibold underline" href="#plan-policy-heading">plan terms</a> for this one-time purchase.</span>
          </label>
          <button type="submit" className={button + " justify-self-start"} disabled={busy || !availablePlan || !acceptedTerms}>Get payment instructions</button>
        </form>
      )}
      {(awaiting || needsInfo) && (
        <form className="grid gap-3 text-sm leading-6" onSubmit={event => {
          event.preventDefault();
          void update("/orders/" + order.id + "/proof", { reference, receiptSent });
        }}>
          {awaiting && (order.upiId
            ? <p>Pay exactly <strong>{formatRupees(order.offer.amount)}</strong> to UPI ID <strong className="break-all">{order.upiId}</strong>.</p>
            : <p>Payment instructions are temporarily unavailable. Contact support before paying.</p>)}
          <p>Use WhatsApp to attach your UPI receipt and include your registered mobile number. Then submit the transaction reference below.</p>
          <a href={supportUrl} target="_blank" rel="noreferrer" className={secondary + " justify-self-start"}>Open WhatsApp for payment proof</a>
          <label className="grid gap-1 font-semibold">
            UPI transaction reference
            <input value={reference} onChange={event => setReference(event.target.value)} autoComplete="off" required maxLength={32}
              pattern="[A-Za-z0-9]{10,32}" className="min-h-11 w-full rounded-lg border border-slate-300 px-3" />
          </label>
          <label className="flex min-h-11 items-start gap-3">
            <input type="checkbox" required className="mt-1 size-4" checked={receiptSent} onChange={event => setReceiptSent(event.target.checked)} />
            <span>I sent my receipt on WhatsApp.</span>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={button} disabled={busy || !receiptSent}>Submit payment proof</button>
            {awaiting && <button type="button" className={secondary} disabled={busy} onClick={() => {
              if (window.confirm("Cancel this order? Continue only if you have not sent any payment.")) {
                void update("/orders/" + order.id + "/cancel", {});
              }
            }}>Cancel unpaid order</button>}
          </div>
        </form>
      )}
      <Link to="/settings" className="inline-flex min-h-11 items-center text-sm font-semibold text-us27-brand underline">View account settings</Link>
    </section>
  );
}

SubscriptionCheckout.propTypes = { onVerifiedRefresh: PropTypes.func.isRequired };
