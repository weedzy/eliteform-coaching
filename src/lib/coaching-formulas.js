// Catalogue des formules de coaching : le prix de référence vit ici,
// côté serveur, pour qu'aucun montant ne vienne du navigateur.
export const COACHING_FORMULAS = [
  {
    id: "essentiel",
    name: "Formule Essentiel",
    composition: "Programme personnalisé + suivi",
    price_cents: 15000,
    includes: ["Programme personnalisé", "Suivi régulier", "Ajustements selon tes résultats"],
  },
  {
    id: "equilibre",
    name: "Formule Équilibre",
    composition: "Programme + suivi + nutrition",
    price_cents: 20000,
    includes: ["Programme personnalisé", "Suivi régulier", "Suivi nutritionnel", "Ajustements selon tes résultats"],
  },
  {
    id: "complet",
    name: "Formule Complet",
    composition: "Programme + suivi + nutrition + 1 coaching individuel",
    price_cents: 25000,
    includes: [
      "Programme personnalisé",
      "Suivi régulier",
      "Suivi nutritionnel",
      "1 coaching individuel par mois",
    ],
  },
  {
    id: "renforce",
    name: "Formule Renforcé",
    composition: "Programme + suivi + nutrition + 2 coachings individuels",
    price_cents: 30000,
    includes: [
      "Programme personnalisé",
      "Suivi régulier",
      "Suivi nutritionnel",
      "2 coachings individuels par mois",
    ],
  },
];

export const findCoachingFormula = (id) => COACHING_FORMULAS.find((formula) => formula.id === id) || null;

export const formatEuros = (cents) => `${Math.round(cents) / 100} €`;