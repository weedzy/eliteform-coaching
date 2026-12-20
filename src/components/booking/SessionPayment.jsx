import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { createSessionCheckout } from "@/lib/server-fns";

export default function SessionPayment({ booking }) {
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const createCheckoutFn = useServerFn(createSessionCheckout);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!containerRef.current) return;

    let alive = true;
    let mount = null;

    (async () => {
      const handle = await base44.payments.mountCheckout(
        containerRef.current,
        {
          provider: "paypal",
          currency: "eur",
          intent: "capture",
          createCheckout: () => createCheckoutFn({ data: { booking_id: booking.id } }),
        },
        {
          onComplete: ({ checkout_id }) => {
            if (checkout_id) navigate({ to: "/paiement-confirme", search: { checkout_id } });
          },
          onCancel: () => setNotice("Paiement annulé. Vous pouvez régler cette séance plus tard depuis votre espace."),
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
  }, [booking.id]);

  return (
    <div>
      <div ref={containerRef} className="min-h-[48px]" />
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        Carte bancaire ou compte PayPal · paiement sécurisé
      </p>
      {notice ? <p className="mt-3 text-[13px] leading-relaxed text-ink/60">{notice}</p> : null}
      {error ? <p className="mt-3 text-[13px] text-destructive">{error}</p> : null}
    </div>
  );
}