// Récapitulatif affiché avant la saisie de la carte : ce qui est acheté,
// les précisions utiles et le montant total.
export function formatAmount(amount, currency = "eur") {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "";
  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: String(currency || "eur").toUpperCase(),
    }).format(value);
  } catch {
    return `${value.toFixed(2)} €`;
  }
}

export default function OrderSummary({ title, details = [], amount, currency = "eur" }) {
  const total = formatAmount(amount, currency);
  const lines = (details || []).filter(Boolean);

  return (
    <div className="rounded-md border border-line bg-mist/40 p-4">
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Détail de la commande</p>
      <p className="mt-2 font-heading text-sm font-bold uppercase leading-snug tracking-[0.04em] text-ink">
        {title}
      </p>
      {lines.length ? (
        <ul className="mt-2 space-y-1">
          {lines.map((line) => (
            <li key={line} className="text-[13px] leading-relaxed text-ink/60">
              {line}
            </li>
          ))}
        </ul>
      ) : null}
      {total ? (
        <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Total à payer</span>
          <span className="font-display text-lg leading-none text-pulse">{total}</span>
        </div>
      ) : null}
    </div>
  );
}