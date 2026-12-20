import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { cancelBooking, getMyBookings, getMyPurchases } from "@/lib/server-fns";
import { formatSlotDate } from "@/lib/booking-slots";

export const Route = createFileRoute("/_authed/compte")({
  head: () => ({ meta: [{ title: "Mon espace — ÉLAN" }] }),
  loader: async () => {
    const [bookings, purchases] = await Promise.all([getMyBookings(), getMyPurchases()]);
    return { bookings, purchases };
  },
  component: ComptePage,
});

function ComptePage() {
  const { bookings, purchases } = Route.useLoaderData();
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  const cancel = async (id) => {
    setBusy(id);
    setError("");
    try {
      await cancelBooking({ data: { id } });
      await router.invalidate();
    } catch (err) {
      setError(err?.message || "L’annulation n’a pas abouti.");
    } finally {
      setBusy(null);
    }
  };

  const upcoming = bookings.filter((b) => b.status === "confirmed");

  return (
    <section className="bg-paper">
      <div className="shell py-12 md:py-20">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-steel">
          <span className="h-1.5 w-1.5 bg-pulse" />
          Mon espace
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
              <div className="mt-4 rounded-md border border-line bg-white p-6">
                <p className="text-[15px] leading-relaxed text-ink/60">
                  Aucune séance réservée pour le moment.
                </p>
                <a
                  href="/reserver"
                  className="mt-4 inline-block rounded-md bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-pulse"
                >
                  Réserver une séance
                </a>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {upcoming.map((booking) => (
                  <li
                    key={booking.id}
                    className="flex flex-col gap-4 rounded-md border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="font-display text-base uppercase text-ink">{booking.session_name}</div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
                        {formatSlotDate(booking.slot_date)} · {booking.slot_time} · {booking.duration_min} min
                      </div>
                      <div className="mt-1 text-[13px] text-ink/50">
                        {booking.price === 0 ? "Séance offerte" : `${booking.price} €`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => cancel(booking.id)}
                      disabled={busy === booking.id}
                      className="shrink-0 rounded-md border border-ink/20 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
                    >
                      {busy === booking.id ? "Annulation…" : "Annuler"}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {bookings.some((b) => b.status === "cancelled") ? (
              <div className="mt-8">
                <h3 className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Séances annulées</h3>
                <ul className="mt-3 space-y-2">
                  {bookings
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
            <h2 className="font-display text-lg uppercase text-ink">Mes programmes</h2>
            {purchases.length === 0 ? (
              <div className="mt-4 rounded-md border border-line bg-white p-6">
                <p className="text-[15px] leading-relaxed text-ink/60">Aucun programme commandé.</p>
                <a
                  href="/programmes"
                  className="mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-ink underline underline-offset-4 hover:text-pulse"
                >
                  Voir les programmes
                </a>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {purchases.map((purchase) => (
                  <li key={purchase.id} className="rounded-md border border-line bg-white p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-display text-base uppercase text-ink">{purchase.program_name}</div>
                      <span
                        className={`shrink-0 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] ${
                          purchase.status === "paid" ? "bg-ink text-paper" : "bg-mist text-ink/70"
                        }`}
                      >
                        {purchase.status === "paid" ? "Actif" : "En attente de paiement"}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
                      {purchase.amount} €
                    </div>
                    {purchase.status !== "paid" ? (
                      <p className="mt-3 text-[13px] leading-relaxed text-ink/55">
                        Le paiement en ligne est en cours d’activation. Vous recevrez le lien de paiement par email dès
                        qu’il sera disponible.
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}