import { useEffect, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { cancelBooking, deleteMyAccount, getMyBookings, getMyCoaching, getMyPurchases } from "@/lib/server-fns";
import CoachingPlan from "@/components/account/CoachingPlan";
import { formatSlotDate } from "@/lib/booking-slots";
import { useAuth } from "@/lib/AuthContext";
import SessionPayment from "@/components/booking/SessionPayment";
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

function ComptePage() {
  const { bookings, purchases, plans } = Route.useLoaderData();
  const router = useRouter();
  const { logout } = useAuth();
  const [items, setItems] = useState(bookings);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [payingId, setPayingId] = useState(null);

  useEffect(() => {
    setItems(bookings);
  }, [bookings]);

  // Annulation optimiste : la séance quitte la liste immédiatement, et revient si l'appel échoue.
  const cancel = async (id) => {
    setError("");
    const previous = items;
    setItems((list) => list.map((booking) => (booking.id === id ? { ...booking, status: "cancelled" } : booking)));
    try {
      await cancelBooking({ data: { id } });
      await router.invalidate();
    } catch (err) {
      setItems(previous);
      setError(err?.message || "L’annulation n’a pas abouti.");
    }
  };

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

  const upcoming = items.filter((b) => b.status === "confirmed");

  return (
    <section className="bg-paper">
      <div className="shell py-12 md:py-20">
        <TabRootHeader className="mb-8" />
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
        <h1 className="mt-5 font-display text-[clamp(1.8rem,4.4vw,3.2rem)] uppercase leading-[0.95] text-ink">
          Vos séances<br />
          <span className="text-ink/40">et vos programmes</span>
        </h1>

        {error ? <p className="mt-6 text-[13px] text-destructive">{error}</p> : null}

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div>
            <h2 className="font-display text-lg uppercase text-ink">Séances à venir</h2>
            {upcoming.length === 0 ? (
              <div className="mt-4 rounded-md border border-line bg-card p-6">
                <p className="text-[15px] leading-relaxed text-ink/60">
                  Aucune séance réservée pour le moment.
                </p>
                <Link
                  to="/reserver"
                  className="mt-4 inline-block rounded-md bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-pulse hover:text-white"
                >
                  Réserver une séance
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {upcoming.map((booking) => (
                  <li key={booking.id} className="rounded-md border border-line bg-card p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="font-display text-base uppercase text-ink">{booking.session_name}</div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
                          {formatSlotDate(booking.slot_date)} · {booking.slot_time} · {booking.duration_min} min
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-ink/50">
                          <span>{booking.price === 0 ? "Séance offerte" : `${booking.price} €`}</span>
                          {booking.payment_status === "paid" ? (
                            <span className="bg-ink px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-paper">
                              Réglée
                            </span>
                          ) : null}
                          {booking.payment_status === "pending" ? (
                            <span className="bg-mist px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-pulse">
                              À régler
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {booking.payment_status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => setPayingId(payingId === booking.id ? null : booking.id)}
                            className="rounded-md bg-pulse px-4 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-pulse/85"
                          >
                            {payingId === booking.id ? "Fermer" : `Régler ${booking.price} €`}
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => cancel(booking.id)}
                          className="rounded-md border border-ink/20 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                    {payingId === booking.id ? (
                      <div className="mt-5 border-t border-line pt-5">
                        <SessionPayment booking={booking} />
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}

            {items.some((b) => b.status === "cancelled") ? (
              <div className="mt-8">
                <h3 className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Séances annulées</h3>
                <ul className="mt-3 space-y-2">
                  {items
                    .filter((b) => b.status === "cancelled")
                    .map((booking) => (
                      <li
                        key={booking.id}
                        className="flex items-baseline justify-between gap-4 border-b border-line pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-steel"
                      >
                        <span>{booking.session_name}</span>
                        <span>
                          {formatSlotDate(booking.slot_date)} · {booking.slot_time}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div>
            {plans.length > 0 ? (
              <div className="mb-12">
                <h2 className="font-display text-lg uppercase text-ink">Mon accompagnement</h2>
                <ul className="mt-4 space-y-3">
                  {plans.map((plan) => (
                    <CoachingPlan key={plan.id} plan={plan} />
                  ))}
                </ul>
              </div>
            ) : null}

            <h2 className="font-display text-lg uppercase text-ink">Mes programmes</h2>
            {purchases.length === 0 ? (
              <div className="mt-4 rounded-md border border-line bg-card p-6">
                <p className="text-[15px] leading-relaxed text-ink/60">Aucun programme commandé.</p>
                <Link
                  to="/programmes"
                  className="mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-ink underline underline-offset-4 hover:text-pulse"
                >
                  Voir les programmes
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {purchases.map((purchase) => (
                  <li key={purchase.id} className="rounded-md border border-line bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-display text-base uppercase text-ink">{purchase.program_name}</div>
                      <span
                        className={`shrink-0 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] ${
                          purchase.status === "paid" ? "bg-ink text-paper" : "bg-mist text-ink/70"
                        }`}
                      >
                        {purchase.status === "paid"
                          ? "Actif"
                          : purchase.status === "cancelled"
                            ? "Annulé"
                            : "En attente"}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
                      {purchase.amount} €
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-16 border-t border-line pt-8">
          <h2 className="font-display text-lg uppercase text-ink">Supprimer mon compte</h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink/60">
            Cette action supprime définitivement votre compte, vos séances réservées et vos accès aux programmes
            achetés, et résilie votre accompagnement mensuel. Aucune de ces données ne pourra être récupérée ensuite.
          </p>
          {deleteError ? <p className="mt-3 text-[13px] text-destructive">{deleteError}</p> : null}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="mt-5 rounded-md border border-destructive/40 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground"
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