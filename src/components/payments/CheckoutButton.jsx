import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getStripePublishableKey } from "@/lib/server-fns";
import EmbeddedCheckout from "@/components/payments/EmbeddedCheckout";
import OrderSummary from "@/components/payments/OrderSummary";
import { paymentErrorMessage } from "@/lib/payment-errors";

// Ouvre le formulaire de paiement intégré : la commande est créée côté serveur,
// le récapitulatif s'affiche, puis Stripe prend le relais dans la page.
export default function CheckoutButton({
  label,
  onCreate,
  value,
  currency = "eur",
  title,
  details = [],
}) {
  const getKey = useServerFn(getStripePublishableKey);
  const [phase, setPhase] = useState("idle");
  const [clientSecret, setClientSecret] = useState("");
  const [publishableKey, setPublishableKey] = useState("");
  const [error, setError] = useState("");

  const start = async () => {
    setError("");
    setPhase("loading");
    try {
      const [checkout, key] = await Promise.all([onCreate(), getKey()]);
      if (!checkout?.client_secret) throw new Error("Le paiement n’a pas pu être ouvert.");
      if (!key) throw new Error("Le paiement par carte n’est pas encore configuré.");
      setClientSecret(checkout.client_secret);
      setPublishableKey(key);
      setPhase("form");
      if (typeof window !== "undefined" && window.gtag) {
        const params = {
          send_to: "AW-18645981728/rYpmCMDGwdAdEKC0jLtF",
          currency: String(currency).toUpperCase(),
        };
        const amount = Number(value);
        if (Number.isFinite(amount) && amount > 0) params.value = amount;
        window.gtag("event", "conversion", params);
      }
    } catch (err) {
      setError(
        paymentErrorMessage(err, "Le paiement n’a pas pu être ouvert. Réessayez dans un instant."),
      );
      setPhase("idle");
    }
  };

  if (phase === "form") {
    return (
      <div className="rounded-md border border-line bg-paper p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">
            Paiement sécurisé
          </span>
          <button
            type="button"
            onClick={() => {
              setPhase("idle");
              setClientSecret("");
            }}
            className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/60 underline underline-offset-4 transition-colors hover:text-pulse"
          >
            Fermer
          </button>
        </div>
        <OrderSummary title={title || label} details={details} amount={value} currency={currency} />
        <div className="mt-4">
          <EmbeddedCheckout clientSecret={clientSecret} publishableKey={publishableKey} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={start}
        disabled={phase === "loading"}
        className="w-full rounded-md bg-ink px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse hover:text-white disabled:opacity-60"
      >
        {phase === "loading" ? "Préparation du paiement…" : label}
      </button>
      {error ? (
        <div className="mt-3 rounded-md border border-destructive/40 bg-destructive/10 p-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-destructive">
            Paiement impossible
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink/80">{error}</p>
        </div>
      ) : null}
    </div>
  );
}