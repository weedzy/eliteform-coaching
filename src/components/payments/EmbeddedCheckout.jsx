import { useEffect, useRef, useState } from "react";
import { loadStripeJs } from "@/lib/loadStripeJs";
import { paymentErrorMessage } from "@/lib/payment-errors";

// Reprend les couleurs du site : fond sombre, accent rouge.
const APPEARANCE = {
  theme: "stripe",
  labels: "auto",
  inputs: "spaced",
  variables: {
    borderRadius: "4px",
    colorBackground: "#111111",
    colorDanger: "#df1b41",
    colorPrimary: "#DC2626",
    colorSuccess: "#00c853",
    colorText: "#ffffff",
    fontFamily: "default",
    fontSizeBase: "16px",
    spacingUnit: "4px",
  },
};

export default function EmbeddedCheckout({ clientSecret, publishableKey }) {
  const containerRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let form = null;

    (async () => {
      try {
        const Stripe = await loadStripeJs();
        if (cancelled || !containerRef.current) return;

        const stripe = Stripe(publishableKey);
        const checkout = stripe.initCheckoutFormSdk({ clientSecret, appearance: APPEARANCE });
        form = checkout.createForm({ layout: "expanded" });
        form.mount(containerRef.current);

        const actions = await checkout.loadActions();
        if (cancelled) return;
        if (actions.type !== "success") {
          setError(
            paymentErrorMessage(
              actions.error,
              "Le paiement n’est pas disponible pour le moment. Réessayez dans un instant.",
            ),
          );
          setStatus("error");
          return;
        }

        form.on("confirm", async (event) => {
          try {
            const result = await actions.actions.confirm({ formConfirmEvent: event });
            const sessionId =
              result?.session?.id || String(clientSecret || "").split("_secret_")[0] || "";
            window.location.assign(`/paiement-confirme?session_id=${encodeURIComponent(sessionId)}`);
          } catch (err) {
            setError(paymentErrorMessage(err));
          }
        });

        setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        setError(
          paymentErrorMessage(
            err,
            "Le formulaire de paiement n’a pas pu être chargé. Rechargez la page et réessayez.",
          ),
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      try {
        form?.destroy();
      } catch {
        // déjà démonté
      }
    };
  }, [clientSecret, publishableKey]);

  return (
    <div>
      {status === "loading" ? (
        <p className="py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-steel">
          Chargement du paiement…
        </p>
      ) : null}
      <div ref={containerRef} />
      {error ? (
        <div className="mt-3 rounded-md border border-destructive/40 bg-destructive/10 p-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-destructive">
            Paiement refusé
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink/80">{error}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-ink/50">
            Aucun montant n’a été débité. Vous pouvez réessayer avec une autre carte.
          </p>
        </div>
      ) : null}
    </div>
  );
}