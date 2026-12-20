import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { cancelBooking } from "@/lib/server-fns";
import SessionPayment from "@/components/booking/SessionPayment";

const LIMIT = 3;

const dayParts = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return {
    day: date.toLocaleDateString("fr-FR", { day: "2-digit", timeZone: "UTC" }),
    month: date.toLocaleDateString("fr-FR", { month: "short", timeZone: "UTC" }),
  };
};

const sortBySlot = (a, b) => `${a.slot_date}T${a.slot_time}`.localeCompare(`${b.slot_date}T${b.slot_time}`);

export default function UpcomingSessions({ bookings }) {
  const router = useRouter();
  const [payingId, setPayingId] = useState(null);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [showCancelled, setShowCancelled] = useState(false);

  const upcoming = bookings.filter((booking) => booking.status === "confirmed").sort(sortBySlot);
  const cancelled = bookings.filter((booking) => booking.status === "cancelled").sort(sortBySlot);
  const visible = showAll ? upcoming : upcoming.slice(0, LIMIT);

  const cancel = async (id) => {
    setError("");
    try {
      await cancelBooking({ data: { id } });
      await router.invalidate();
    } catch (err) {
      setError(err?.message || "L’annulation n’a pas abouti.");
    }
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg uppercase text-ink">Prochaines séances</h2>
        {upcoming.length > 0 ? (
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">{upcoming.length}</span>
        ) : null}
      </div>

      {error ? <p className="mt-3 text-[13px] text-destructive">{error}</p> : null}

      {upcoming.length === 0 ? (
        <div className="mt-3 rounded-md border border-line bg-card p-5">
          <p className="text-[14px] leading-relaxed text-ink/60">Aucune séance réservée pour le moment.</p>
          <Link
            to="/reserver"
            className="mt-3 inline-block rounded-md bg-ink px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-paper transition-colors hover:bg-pulse hover:text-white"
          >
            Réserver une séance
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {visible.map((booking) => {
              const date = dayParts(booking.slot_date);
              const pending = booking.payment_status === "pending";
              return (
                <li key={booking.id} className="rounded-md border border-line bg-card">
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <div className="w-11 shrink-0 text-center">
                      <div className="font-display text-[17px] uppercase leading-none text-ink">{date.day}</div>
                      <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-steel">
                        {date.month}
                      </div>
                      <div className="font-mono text-[10px] text-ink/60">{booking.slot_time}</div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-[13px] uppercase leading-tight text-ink">
                        {booking.session_name}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                        <span>{booking.duration_min} min</span>
                        <span>·</span>
                        <span>{booking.price === 0 ? "Offerte" : `${booking.price} €`}</span>
                        {booking.payment_status === "paid" ? (
                          <span className="bg-ink px-1.5 py-0.5 text-paper">Réglée</span>
                        ) : null}
                        {pending ? <span className="bg-mist px-1.5 py-0.5 text-pulse">À régler</span> : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {pending ? (
                        <button
                          type="button"
                          onClick={() => setPayingId(payingId === booking.id ? null : booking.id)}
                          className="rounded-md bg-pulse px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-pulse/85"
                        >
                          {payingId === booking.id ? "Fermer" : "Régler"}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => cancel(booking.id)}
                        className="rounded-md border border-ink/20 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-destructive hover:text-destructive"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>

                  {payingId === booking.id ? (
                    <div className="border-t border-line p-3">
                      <SessionPayment booking={booking} />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {upcoming.length > LIMIT ? (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="mt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-steel underline underline-offset-4 transition-colors hover:text-pulse"
            >
              {showAll ? "Réduire" : `Tout afficher (${upcoming.length})`}
            </button>
          ) : null}
        </>
      )}

      {cancelled.length > 0 ? (
        <div className="mt-5 border-t border-line pt-3">
          <button
            type="button"
            onClick={() => setShowCancelled((value) => !value)}
            className="font-mono text-[9px] uppercase tracking-[0.18em] text-steel transition-colors hover:text-pulse"
          >
            {showCancelled ? "Masquer" : "Afficher"} les séances annulées ({cancelled.length})
          </button>
          {showCancelled ? (
            <ul className="mt-2 space-y-1">
              {cancelled.map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-baseline justify-between gap-4 border-b border-line pb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-steel last:border-0"
                >
                  <span className="truncate">{booking.session_name}</span>
                  <span className="shrink-0">
                    {booking.slot_date} · {booking.slot_time}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}