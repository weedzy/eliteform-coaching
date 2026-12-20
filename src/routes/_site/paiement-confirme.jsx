import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import BackButton from "@/components/site/BackButton";
import { formatSlotDate } from "@/lib/booking-slots";
import { finalizePurchase } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/paiement-confirme")({
  validateSearch: (search) => ({
    checkout_id: typeof search?.checkout_id === "string" ? search.checkout_id : undefined,
    session_id: typeof search?.session_id === "string" ? search.session_id : undefined,
  }),
  head: () => ({ meta: [{ title: "Paiement — ÉLAN" }] }),
  component: PaymentConfirmation,
});

// Achat confirmé côté serveur : on compte la conversion une seule fois par commande,
// Google dédupliquant sur `transaction_id`.
function trackPurchase(result) {
  if (typeof window === "undefined" || !window.gtag) return;
  if (result?.status !== "paid") return;
  const order = result.order || {};
  const isCoaching = result.kind === "coaching";
  const params = {
    send_to: isCoaching
      ? "AW-18645981728/dsOgCLT1vtAdEKC0jLtF"
      : "AW-18645981728/KrqNCI31vtAdEKC0jLtF",
    currency: String(order.currency || "eur").toUpperCase(),
  };
  const value = Number(result.kind === "session" ? order.price : order.amount);
  if (Number.isFinite(value) && value > 0) params.value = value;
  if (order.id) params.transaction_id = order.id;
  window.gtag("event", "conversion", params);
}

const TITLES = {
  loading: "Vérification du paiement",
  paid: "Paiement confirmé",
  pending: "Paiement en cours",
  not_found: "Paiement non finalisé",
  error: "Paiement non finalisé",
};

function PaymentConfirmation() {
  // Stripe renvoie l'identifiant du paiement dans `session_id`.
  const { checkout_id, session_id } = Route.useSearch();
  const checkoutId = checkout_id || session_id;
  const [result, setResult] = useState({ status: "loading" });

  useEffect(() => {
    if (!checkoutId) {
      setResult({ status: "not_found" });
      return;
    }
    let alive = true;
    finalizePurchase({ data: { checkout_id: checkoutId } })
      .then((response) => {
        if (!alive) return;
        setResult(response ?? { status: "error" });
        trackPurchase(response);
      })
      .catch(() => {
        if (alive) setResult({ status: "error" });
      });
    return () => {
      alive = false;
    };
  }, [checkoutId]);

  const paid = result.status === "paid";
  const isSession = result.kind === "session";
  const isCoaching = result.kind === "coaching";

  return (
    <section className="bg-paper">
      <div className="shell max-w-3xl py-10 md:py-14">
        <BackButton className="mb-6" />
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-steel">
          <span className="h-1.5 w-1.5 bg-pulse" />
          Commande
        </div>
        <h1 className="mt-5 font-display text-[clamp(1.8rem,4.4vw,3rem)] uppercase leading-[0.95] text-ink">
          {TITLES[result.status] ?? TITLES.error}
        </h1>

        {result.status === "loading" ? (
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink/60">
            Nous vérifions votre règlement auprès de notre prestataire de paiement.
          </p>
        ) : null}

        {paid ? (
          <>
            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink/65">
              {isSession ? (
                <>
                  Votre séance{" "}
                  <strong className="font-semibold text-ink">{result.order?.session_name}</strong>
                  {result.order?.slot_date
                    ? ` du ${formatSlotDate(result.order.slot_date)} à ${result.order.slot_time}`
                    : ""}{" "}
                  est réglée et confirmée.
                </>
              ) : isCoaching ? (
                <>
                  Votre{" "}
                  <strong className="font-semibold text-ink">
                    {result.order?.formula_name || result.order?.program_name}
                  </strong>{" "}
                  est active. Votre accompagnement apparaît dès maintenant dans votre espace, avec son suivi mensuel.
                </>
              ) : (
                <>
                  Votre programme <strong className="font-semibold text-ink">{result.order?.program_name}</strong> est
                  disponible dès maintenant dans votre espace.
                </>
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/compte"
                className="rounded-md bg-ink px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-pulse hover:text-white"
              >
                Voir mon espace
              </Link>
              {isSession ? (
                <Link
                  to="/reserver"
                  className="rounded-md border border-ink/20 px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-pulse hover:text-pulse"
                >
                  Réserver une autre séance
                </Link>
              ) : (
                <Link
                  to="/programmes"
                  className="rounded-md border border-ink/20 px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-pulse hover:text-pulse"
                >
                  Tous les programmes
                </Link>
              )}
            </div>
          </>
        ) : null}

        {result.status === "pending" ? (
          <>
            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink/65">
              Le règlement n’a pas encore été confirmé. Votre commande apparaîtra dans votre espace dès réception de
              la confirmation, sans nouvelle action de votre part.
            </p>
            <Link
              to="/compte"
              className="mt-8 inline-block rounded-md bg-ink px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-pulse hover:text-white"
            >
              Voir mon espace
            </Link>
          </>
        ) : null}

        {result.status === "not_found" || result.status === "error" ? (
          <>
            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink/65">
              Aucun règlement confirmé ne correspond à cette page. Si vous venez de payer, ouvrez votre espace : la
              commande y apparaîtra dès confirmation du paiement.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/compte"
                className="rounded-md bg-ink px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-pulse hover:text-white"
              >
                Voir mon espace
              </Link>
              <Link
                to="/programmes"
                className="rounded-md border border-ink/20 px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-pulse hover:text-pulse"
              >
                Tous les programmes
              </Link>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}