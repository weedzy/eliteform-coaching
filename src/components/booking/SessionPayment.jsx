import { useServerFn } from "@tanstack/react-start";
import { createSessionCheckout } from "@/lib/server-fns";
import CheckoutButton from "@/components/payments/CheckoutButton";

export default function SessionPayment({ booking }) {
  const createCheckoutFn = useServerFn(createSessionCheckout);

  return (
    <div>
      <CheckoutButton
        label={`Payer ${booking.price} € par carte bancaire`}
        value={booking.price}
        onCreate={() => createCheckoutFn({ data: { booking_id: booking.id } })}
      />
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        Carte bancaire · paiement sécurisé
      </p>
    </div>
  );
}