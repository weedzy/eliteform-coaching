import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { createCoachingCheckout } from "@/lib/server-fns";
import { formatEuros } from "@/lib/coaching-formulas";
import CheckoutButton from "@/components/payments/CheckoutButton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function FormulaCheckout({ formula, onClose }) {
  const createCheckoutFn = useServerFn(createCoachingCheckout);
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();

  return (
    <Dialog open={Boolean(formula)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto border-line bg-card">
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

        {isAuthenticated && formula ? (
          <>
            <CheckoutButton
              key={formula.id}
              label={`Payer ${formatEuros(formula.price_cents)} / mois par carte`}
              value={formula.price_cents / 100}
              title={formula.name}
              details={[
                formula.composition,
                `Facturé ${formatEuros(formula.price_cents)} chaque mois, résiliable à tout moment`,
              ]}
              onCreate={() => createCheckoutFn({ data: { formula_id: formula.id } })}
            />
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              Carte bancaire · abonnement mensuel sécurisé
            </p>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}