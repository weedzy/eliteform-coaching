import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { requestProgram } from "@/lib/server-fns";

export default function BuyProgram({ program }) {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleClick = async () => {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const result = await requestProgram({ data: { program_id: program.id } });
      setStatus("done");
      setMessage(
        result.already
          ? "Ce programme est déjà dans votre espace."
          : "Commande enregistrée. Le paiement en ligne est en cours d’activation : vous recevrez le lien de paiement par email dès qu’il sera disponible."
      );
    } catch (error) {
      setStatus("error");
      setMessage(error?.message || "La commande n’a pas abouti. Réessayez dans un instant.");
    }
  };

  if (status === "done") {
    return (
      <div className="mt-6 rounded-sm border border-pulse/40 bg-mist/60 p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/60">Commande enregistrée</p>
        <p className="mt-2 text-[14px] leading-relaxed text-ink/75">{message}</p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={handleClick}
        disabled={status === "sending" || isLoadingAuth}
        className="w-full rounded-md bg-ink px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse disabled:opacity-60"
      >
        {status === "sending" ? "Enregistrement…" : "Commander ce programme"}
      </button>
      {status === "error" ? <p className="mt-3 text-[13px] text-destructive">{message}</p> : null}
      {!isAuthenticated && !isLoadingAuth ? (
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          Connexion requise pour commander
        </p>
      ) : null}
    </div>
  );
}