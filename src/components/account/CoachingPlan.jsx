import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { cancelMyCoaching } from "@/lib/server-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const formatDay = (value) =>
  value ? new Date(value).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) : "";

function describe(plan) {
  const until = plan.paid_until ? new Date(plan.paid_until).getTime() : 0;
  const paid = until > Date.now();
  if (plan.subscription_status === "canceled") {
    return paid ? `Résilié · accès jusqu’au ${formatDay(plan.paid_until)}` : "Résilié";
  }
  if (plan.subscription_status === "paused") {
    return paid ? `En pause · accès jusqu’au ${formatDay(plan.paid_until)}` : "En pause";
  }
  if (paid) return `Actif · prochain prélèvement le ${formatDay(plan.paid_until)}`;
  return "Renouvellement en attente de confirmation";
}

export default function CoachingPlan({ plan }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const canceled = plan.subscription_status === "canceled";

  const cancel = async () => {
    setBusy(true);
    setError("");
    try {
      await cancelMyCoaching({ data: { id: plan.id } });
      await router.invalidate();
    } catch (err) {
      setError(err?.message || "La résiliation n’a pas abouti.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-md border border-line bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="font-display text-base uppercase text-ink">{plan.formula_name}</div>
        <span
          className={`shrink-0 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] ${
            canceled ? "bg-mist text-ink/70" : "bg-ink text-paper"
          }`}
        >
          {canceled ? "Résilié" : plan.subscription_status === "paused" ? "En pause" : "Actif"}
        </span>
      </div>
      <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
        {plan.amount} € / mois
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-ink/60">{describe(plan)}</p>

      {error ? <p className="mt-2 text-[13px] text-destructive">{error}</p> : null}

      {!canceled ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              disabled={busy}
              className="mt-4 rounded-md border border-ink/20 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
            >
              Résilier
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Résilier {plan.formula_name} ?</AlertDialogTitle>
              <AlertDialogDescription>
                Votre accompagnement reste actif jusqu’au {formatDay(plan.paid_until) || "terme de la période réglée"},
                puis s’arrête. Aucun nouveau prélèvement ne sera effectué.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={cancel}
                disabled={busy}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {busy ? "Résiliation…" : "Résilier"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </li>
  );
}