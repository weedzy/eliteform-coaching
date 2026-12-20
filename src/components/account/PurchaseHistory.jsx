import { useState } from "react";
import { Link } from "@tanstack/react-router";

const LIMIT = 4;

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Paris",
  });
};

const STATUS = {
  paid: { label: "Actif", className: "bg-ink text-paper" },
  cancelled: { label: "Remboursé", className: "bg-mist text-ink/60" },
  requested: { label: "En attente", className: "bg-mist text-pulse" },
};

export default function PurchaseHistory({ purchases }) {
  const [showAll, setShowAll] = useState(false);

  const history = purchases
    .slice()
    .sort((a, b) => String(b.created_date || "").localeCompare(String(a.created_date || "")));
  const visible = showAll ? history : history.slice(0, LIMIT);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg uppercase text-ink">Historique des programmes</h2>
        {history.length > 0 ? (
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">{history.length}</span>
        ) : null}
      </div>

      {history.length === 0 ? (
        <div className="mt-3 rounded-md border border-line bg-card p-5">
          <p className="text-[14px] leading-relaxed text-ink/60">Aucun programme commandé pour le moment.</p>
          <Link
            to="/programmes"
            className="mt-3 inline-block font-mono text-[9px] uppercase tracking-[0.18em] text-ink underline underline-offset-4 transition-colors hover:text-pulse"
          >
            Voir les programmes
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-3 overflow-hidden rounded-md border border-line bg-card">
            {visible.map((purchase) => {
              const status = STATUS[purchase.status] || STATUS.requested;
              return (
                <li
                  key={purchase.id}
                  className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 last:border-0"
                >
                  <div className="min-w-0">
                    <div className="truncate font-display text-[13px] uppercase leading-tight text-ink">
                      {purchase.program_name}
                    </div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                      {formatDate(purchase.created_date)} · {purchase.amount} €
                    </div>
                  </div>
                  <span className={`shrink-0 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] ${status.className}`}>
                    {status.label}
                  </span>
                </li>
              );
            })}
          </ul>

          {history.length > LIMIT ? (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="mt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-steel underline underline-offset-4 transition-colors hover:text-pulse"
            >
              {showAll ? "Réduire" : `Tout afficher (${history.length})`}
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}