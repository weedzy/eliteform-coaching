import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { createProgramCheckout, hasPurchasedProgram } from "@/lib/server-fns";

export default function BuyProgram({ program }) {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const createCheckoutFn = useServerFn(createProgramCheckout);
  const checkOwnedFn = useServerFn(hasPurchasedProgram);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [owned, setOwned] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      setChecking(false);
      return;
    }
    let alive = true;
    checkOwnedFn({ data: { program_id: program.id } })
      .then((value) => {
        if (alive) setOwned(Boolean(value));
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, [isAuthenticated, isLoadingAuth, program.id]);

  useEffect(() => {
    if (isLoadingAuth || !isAuthenticated || checking || owned || !containerRef.current) return;

    let alive = true;
    let mount = null;

    (async () => {
      const handle = await base44.payments.mountCheckout(
        containerRef.current,
        {
          provider: "paypal",
          currency: "eur",
          intent: "capture",
          createCheckout: () => createCheckoutFn({ data: { program_id: program.id } }),
        },
        {
          onComplete: ({ checkout_id }) => {
            if (checkout_id) navigate({ to: "/paiement-confirme", search: { checkout_id } });
          },
          onCancel: () => setNotice("Paiement annulé. Vous pouvez réessayer quand vous voulez."),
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
  }, [isAuthenticated, isLoadingAuth, checking, owned, program.id]);

  if (!isLoadingAuth && !isAuthenticated) {
    return (
      <div className="mt-6">
        <button
          type="button"
          onClick={navigateToLogin}
          className="w-full rounded-md bg-ink px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse hover:text-white"
        >
          Se connecter pour acheter
        </button>
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          Un compte est nécessaire pour retrouver votre programme
        </p>
      </div>
    );
  }

  if (checking) {
    return <div className="mt-6 h-[48px] animate-pulse rounded-md bg-mist" />;
  }

  if (owned) {
    return (
      <div className="mt-6">
        <Link
          to="/compte"
          className="block w-full rounded-md bg-pulse px-5 py-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-white transition-colors hover:bg-pulse/85"
        >
          Ouvrir mon espace
        </Link>
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          Programme déjà acheté · disponible dans votre espace
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div ref={containerRef} className="min-h-[48px]" />
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        Paiement sécurisé par PayPal · accès immédiat
      </p>
      {notice ? <p className="mt-3 text-[13px] leading-relaxed text-ink/60">{notice}</p> : null}
      {error ? <p className="mt-3 text-[13px] text-destructive">{error}</p> : null}
    </div>
  );
}