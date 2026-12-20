import { useState } from "react";

// Ouvre le paiement par carte bancaire : la commande est créée côté serveur,
// puis le client est redirigé vers la page de paiement sécurisée.
export default function CheckoutButton({ label, onCreate }) {
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const start = async () => {
    setError("");
    setPaying(true);

    // La page de paiement Stripe ne peut pas s'afficher dans un cadre : dans l'aperçu,
    // on ouvre un onglet dès le clic, puis on le dirige vers le paiement.
    const framed = window.self !== window.top;
    const tab = framed ? window.open("", "_blank") : null;
    if (framed && !tab) {
      setError("Autorisez les fenêtres pop-up pour continuer vers le paiement.");
      setPaying(false);
      return;
    }
    if (tab) tab.opener = null;

    try {
      const checkout = await onCreate();
      const url = checkout?.redirect_url;
      if (!url) throw new Error("Le paiement n’a pas pu être ouvert.");
      if (tab) tab.location.replace(url);
      else window.location.assign(url);
    } catch (err) {
      tab?.close();
      setError(err?.message || "Le paiement n’a pas abouti. Réessayez.");
      setPaying(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={start}
        disabled={paying}
        className="w-full rounded-md bg-ink px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse hover:text-white disabled:opacity-60"
      >
        {paying ? "Ouverture du paiement…" : label}
      </button>
      {error ? <p className="mt-3 text-[13px] text-destructive">{error}</p> : null}
    </div>
  );
}