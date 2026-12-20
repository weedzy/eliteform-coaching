import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { createProgramCheckout, hasPurchasedProgram } from "@/lib/server-fns";
import CheckoutButton from "@/components/payments/CheckoutButton";

export default function BuyProgram({ program }) {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const createCheckoutFn = useServerFn(createProgramCheckout);
  const checkOwnedFn = useServerFn(hasPurchasedProgram);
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
      <CheckoutButton
        label={`Payer ${program.price} € par carte bancaire`}
        value={program.price}
        title={program.name}
        details={[
          program.weeks && program.sessions_per_week
            ? `${program.weeks} semaines · ${program.sessions_per_week} séances par semaine`
            : "",
          program.level ? `Niveau ${program.level}` : "",
          "Programme disponible immédiatement dans votre espace",
        ]}
        onCreate={() => createCheckoutFn({ data: { program_id: program.id } })}
      />
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        Paiement sécurisé par carte bancaire · accès immédiat
      </p>
    </div>
  );
}