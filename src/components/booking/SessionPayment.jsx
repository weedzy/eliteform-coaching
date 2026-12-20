import { useServerFn } from "@tanstack/react-start";
import { createSessionCheckout } from "@/lib/server-fns";
import CheckoutButton from "@/components/payments/CheckoutButton";

function slotLabel(booking) {
  if (!booking?.slot_date) return "";
  const day = new Date(`${booking.slot_date}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const capitalised = day.charAt(0).toUpperCase() + day.slice(1);
  return booking.slot_time ? `${capitalised} à ${booking.slot_time}` : capitalised;
}

export default function SessionPayment({ booking }) {
  const createCheckoutFn = useServerFn(createSessionCheckout);

  return (
    <div>
      <CheckoutButton
        label={`Payer ${booking.price} € par carte bancaire`}
        value={booking.price}
        title={booking.session_name}
        details={[
          slotLabel(booking),
          booking.duration_min ? `Séance de ${booking.duration_min} minutes` : "",
          "Créneau réservé, confirmé dès réception du paiement",
        ]}
        onCreate={() => createCheckoutFn({ data: { booking_id: booking.id } })}
      />
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        Carte bancaire · paiement sécurisé
      </p>
    </div>
  );
}