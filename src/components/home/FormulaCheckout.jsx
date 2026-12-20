import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { createCoachingCheckout } from "@/lib/server-fns";
import { formatEuros } from "@/lib/coaching-formulas";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function FormulaCheckout({ formula, onClose }) {
  const [container, setContainer] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const createCheckoutFn = useServerFn(createCoachingCheckout);
  const navigate = useNavigate();
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();

  useEffect(() => {
    setError("");
    setNotice("");
  }, [formula?.id]);

  useEffect(() => {
    if (!container || !formula || !isAuthenticated) return;

    let alive = true;
    let mount = null;

    (async () => {
      const handle = await base44.payments.mountCheckout(
        container,
        {
          provider: "paypal",
          currency: "eur",
          intent: "subscription",
          createCheckout: () => createCheckoutFn({ data: { formula_id: formula.id } }),
        },
        {
          onComplete: ({ checkout_id }) => {
            if (checkout_id) navigate({ to: "/paiement-confirme", search: { checkout_id } });
          },
          onCancel: () => setNotice("Paiement annulé. Vous pouvez reprendre quand vous voulez."),
          onError: () => setError("Le paiement n’a pas abouti. Réessayez."),
        },
      );

      if (alive) mount = handle;
      else handle?.destroy?.();
    })().catch(() => {
      if (alive) setError("Le paiement n’a pas pu être chargé. Rechargez la page.");
    });

    return () => {
      alive = false;
      mount?.destroy?.();
    };
  }, [container, formula?.id, isAuthenticated]);

  return (
    <Dialog open={Boolean(formula)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md border-line bg-card">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold uppercase leading-tight text-ink">
            {formula?.name}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-steel">
            {formula?.composition} · {formula ? formatEuros(formula.price_cents) : ""} / mois
          </DialogDescription>
        </DialogHeader>

        <p className="text-[13px] leading-relaxed text-ink/60">
          Abonnement mensuel, résiliable à tout moment depuis votre espace.
        </p>

        {isLoadingAuth ? <p className="text-sm text-steel">Chargement…</p> : null}

        {!isLoadingAuth && !isAuthenticated ? (
          <div>
            <p className="text-sm leading-relaxed text-ink/70">
              Connectez-vous pour régler votre formule et retrouver votre accompagnement dans votre espace.
            </p>
            <button
              type="button"
              onClick={() => navigateToLogin()}
              className="mt-4 w-full rounded-md bg-pulse px-5 py-3.5 font-heading text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-pulse/85"
            >
              Se connecter et payer
            </button>
          </div>
        ) : null}

        {isAuthenticated ? (
          <>
            <div ref={setContainer} className="min-h-[52px]" />
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              Carte bancaire ou compte PayPal · paiement sécurisé
            </p>
          </>
        ) : null}

        {notice ? <p className="text-[13px] leading-relaxed text-ink/60">{notice}</p> : null}
        {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
      </DialogContent>
    </Dialog>
  );
}