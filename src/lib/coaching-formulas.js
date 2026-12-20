// Catalogue des formules de coaching : le prix de référence vit ici,
// côté serveur, pour qu'aucun montant ne vienne du navigateur.
export const COACHING_FORMULAS = [
  {
    id: "essentiel",
    name: "Formule Essentiel",
    composition: "Programme personnalisé + suivi",
    price_cents: 15000,
  },
  {
    id: "equilibre",
    name: "Formule Équilibre",
    composition: "Programme + suivi + nutrition",
    price_cents: 20000,
  },
  {
    id: "complet",
    name: "Formule Complet",
    composition: "Programme + suivi + nutrition + 1 coaching individuel",
    price_cents: 25000,
  },
  {
    id: "renforce",
    name: "Formule Renforcé",
    composition: "Programme + suivi + nutrition + 2 coachings individuels",
    price_cents: 30000,
  },
];

export const findCoachingFormula = (id) => COACHING_FORMULAS.find((formula) => formula.id === id) || null;

export const formatEuros = (cents) => `${Math.round(cents) / 100} €`;