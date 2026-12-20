import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { deleteMyAccount, getMyBookings, getMyCoaching, getMyPurchases } from "@/lib/server-fns";
import CoachingPlan from "@/components/account/CoachingPlan";
import PurchaseHistory from "@/components/account/PurchaseHistory";
import UpcomingSessions from "@/components/account/UpcomingSessions";
import { formatSlotDateShort } from "@/lib/booking-slots";
import { useAuth } from "@/lib/AuthContext";
import TabRootHeader from "@/components/site/TabRootHeader";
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

export const Route = createFileRoute("/_authed/compte")({
  head: () => ({ meta: [{ title: "Mon espace — ÉLAN" }] }),
  loader: async () => {
    const [bookings, purchases, plans] = await Promise.all([getMyBookings(), getMyPurchases(), getMyCoaching()]);
    return { bookings, purchases, plans };
  },
  component: ComptePage,
});

const bySlot = (a, b) => `${a.slot_date}T${a.slot_time}`.localeCompare(`${b.slot_date}T${b.slot_time}`);

function ComptePage() {
  const { bookings, purchases, plans } = Route.useLoaderData();
  const { logout } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const upcoming = bookings.filter((booking) => booking.status === "confirmed").sort(bySlot);
  const next = upcoming[0];
  const activePrograms = purchases.filter((purchase) => purchase.status === "paid").length;

  const removeAccount = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteMyAccount();
      logout();
    } catch (err) {
      setDeleteError(err?.message || "La suppression n’a pas abouti.");
      setDeleting(false);
    }
  };

  return (
    <section className="bg-paper">
      <div className="shell py-8 md:py-12">
        <TabRootHeader className="mb-6" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-steel">
            <span className="h-1.5 w-1.5 bg-pulse" />
            Mon espace
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel underline underline-offset-4 transition-colors hover:text-pulse"
          >
            Se déconnecter
          </button>
        </div>
        <h1 className="mt-3 font-display text-[clamp(1.6rem,4vw,2.6rem)] uppercase leading-[0.96] text-ink">
          Vos séances<br />
          <span className="text-ink/40">et vos programmes</span>
        </h1>

        <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-md border border-line bg-line">
          <Stat label="Séances à venir" value={String(upcoming.length)} />
          <Stat
            label="Prochaine séance"
            value={next ? `${formatSlotDateShort(next.slot_date)} · ${next.slot_time}` : "—"}
          />
          <Stat label="Programmes actifs" value={String(activePrograms)} />
        </dl>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <UpcomingSessions bookings={bookings} />

          <div className="flex flex-col gap-6">
            {plans.length > 0 ? (
              <div>
                <h2 className="font-display text-lg uppercase text-ink">Mon accompagnement</h2>
                <ul className="mt-3 space-y-2">
                  {plans.map((plan) => (
                    <CoachingPlan key={plan.id} plan={plan} />
                  ))}
                </ul>
              </div>
            ) : null}

            <PurchaseHistory purchases={purchases} />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-steel">Supprimer mon compte</h2>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-ink/50">
              Supprime définitivement vos séances, vos accès aux programmes et votre accompagnement mensuel.
            </p>
            {deleteError ? <p className="mt-2 text-[13px] text-destructive">{deleteError}</p> : null}
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="rounded-md border border-destructive/40 px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground"
              >
                Supprimer mon compte
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer définitivement votre compte ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Vos séances, vos accès aux programmes, votre accompagnement mensuel et votre espace membre seront
                  supprimés. Cette action est irréversible.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  onClick={removeAccount}
                  disabled={deleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleting ? "Suppression…" : "Supprimer"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="min-w-0 bg-card px-3 py-2.5">
      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">{label}</dt>
      <dd className="mt-1 truncate font-display text-[13px] uppercase leading-tight text-ink">{value}</dd>
    </div>
  );
}