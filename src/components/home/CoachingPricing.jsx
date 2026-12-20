import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { PricingCard } from "@/components/home/PricingCard";
import FormulaCheckout from "@/components/home/FormulaCheckout";
import { COACHING_FORMULAS, formatEuros } from "@/lib/coaching-formulas";

const BASE_GROUPS = [
  {
    label: "La programmation",
    items: [
      "Programme adapté à tes objectifs",
      "Adapté à ton niveau et ton matériel",
      "Organisation de ta progression",
      "Évolution du programme selon tes besoins",
      "Un plan structuré pour savoir quoi faire",
    ],
  },
  {
    label: "Le suivi inclus",
    items: [
      "Points de suivi réguliers",
      "Analyse de ta progression",
      "Ajustements selon tes résultats",
      "Accompagnement et motivation",
    ],
  },
];

const NUTRITION = [
  {
    items: [
      "Travail sur tes habitudes alimentaires",
      "Objectifs et repères personnalisés",
      "Suivi de ton évolution",
      "Ajustements en fonction de tes résultats",
    ],
  },
];

const INDIVIDUEL = [
  {
    items: [
      "Accompagnement individuel",
      "Travail sur tes besoins spécifiques",
      "Corrections techniques",
      "Bilan et ajustements personnalisés",
    ],
  },
];

const STEPS = [
  ["Bilan initial", "On fait le point sur ta situation, tes objectifs et ton matériel."],
  ["Programme + suivi", "Tu reçois un plan structuré et un suivi régulier de ta progression."],
  ["Options à ta carte", "Tu ajoutes uniquement la nutrition ou le coaching dont tu as besoin."],
  ["Progression", "Ton programme évolue selon tes résultats."],
];

function Kicker({ children }) {
  return (
    <div className="font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-pulse">{children}</div>
  );
}

function Title({ children }) {
  return (
    <h2 className="mt-3 font-heading text-[clamp(1.75rem,4vw,3rem)] font-bold uppercase leading-[1.05] text-ink">
      {children}
    </h2>
  );
}

export default function CoachingPricing() {
  const [selected, setSelected] = useState(null);

  return (
    <section id="offres" className="border-b border-pulse bg-background text-ink">
      <div className="shell py-20 md:py-28">
        <Kicker>Coaching en ligne · Tarifs</Kicker>
        <Title>
          Ton coaching <span className="text-pulse">sur mesure</span>
        </Title>
        <div className="mt-5 h-1 w-20 bg-pulse" />
        <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink/70">
          Un accompagnement construit selon tes objectifs, tes besoins et le niveau de suivi que tu souhaites. Tu ne paies
          pas pour des services dont tu n’as pas besoin.
        </p>
        <div className="mt-8 flex flex-wrap items-end gap-x-3 gap-y-1">
          <span className="font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-steel">À partir de</span>
          <span className="font-heading text-5xl font-bold leading-none text-pulse md:text-6xl">150 €</span>
          <span className="font-heading text-lg font-bold uppercase text-ink">/ mois</span>
        </div>

        <div className="mt-14">
          <Kicker>01 — La base</Kicker>
          <h3 className="mt-2 mb-6 font-heading text-2xl font-bold uppercase text-ink">Le socle de ton accompagnement</h3>
          <PricingCard
            title="Programme personnalisé + suivi"
            price="150 €"
            unit="/ mois"
            groups={BASE_GROUPS}
            note="Idéal si tu veux un plan sur mesure et un coach qui suit ta progression de près."
          />
        </div>

        <div className="mt-14">
          <Kicker>Ton parcours</Kicker>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([name, text], index) => (
              <div key={name} className="rounded-lg bg-card p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pulse font-heading text-sm font-bold text-white">
                  {index + 1}
                </div>
                <div className="mt-4 font-heading text-base font-bold text-ink">{name}</div>
                <p className="mt-1 text-sm leading-relaxed text-steel">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14">
          <Kicker>02 — Les options</Kicker>
          <h3 className="mt-2 mb-6 font-heading text-2xl font-bold uppercase text-ink">Ajoute les options dont tu as besoin</h3>
          <div className="grid gap-4 lg:grid-cols-2">
            <PricingCard title="Suivi nutritionnel" price="+50 €" unit="/ mois" groups={NUTRITION} />
            <PricingCard title="Coaching individuel" price="+50 €" unit="/ séance" groups={INDIVIDUEL} />
          </div>
          <div className="mt-4 rounded-lg border border-pulse p-5">
            <div className="font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-pulse">
              Déjà inclus dans ton socle à 150 €
            </div>
            <p className="mt-2 text-[15px] text-ink">
              Ton programme personnalisé et ton suivi régulier : points de suivi, analyse et ajustements.
            </p>
          </div>
        </div>

        <div className="mt-14">
          <Kicker>03 — Les formules</Kicker>
          <h3 className="mt-2 mb-6 font-heading text-2xl font-bold uppercase text-ink">Exemples d’accompagnement</h3>
          <div className="hidden grid-cols-[180px_1fr_auto] items-center gap-6 px-5 pb-3 font-heading text-[10px] font-bold uppercase tracking-[0.24em] text-steel sm:grid">
            <span>Formule</span>
            <span>Composition</span>
            <span className="text-right">Total</span>
          </div>
          <div className="space-y-2">
            {COACHING_FORMULAS.map((formula) => (
              <button
                key={formula.id}
                type="button"
                onClick={() => setSelected(formula)}
                className="grid w-full gap-1 rounded-lg border-l-4 border-pulse bg-card px-5 py-4 text-left transition-colors hover:bg-mist sm:grid-cols-[180px_1fr_auto] sm:items-center sm:gap-6"
              >
                <div className="font-heading text-base font-bold uppercase tracking-[0.08em] text-ink">
                  {formula.name.replace("Formule ", "")}
                </div>
                <div className="text-sm text-steel">{formula.composition}</div>
                <div className="font-heading text-lg font-bold text-pulse sm:text-right">
                  {formatEuros(formula.price_cents)}
                  <span className="text-sm font-normal text-steel"> /mois</span>
                </div>
              </button>
            ))}
          </div>
          <p className="mt-3 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-steel">
            Clique sur une formule pour régler par carte bancaire ou PayPal
          </p>
        </div>

        <div className="mt-14 max-w-2xl">
          <p className="font-heading text-[clamp(1.4rem,3vw,2rem)] font-bold uppercase leading-tight text-ink">
            Ton objectif. Tes besoins.
            <br />
            <span className="text-pulse">Ton accompagnement.</span>
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-steel">
            Chaque accompagnement est construit à partir de ton bilan initial afin de déterminer le niveau de
            programmation et de suivi le plus adapté à ta situation.
          </p>
          <div className="mt-8">
            <div className="font-heading text-[11px] font-bold uppercase tracking-[0.2em] text-ink">
              Programme personnalisé + suivi + les options dont tu as réellement besoin
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3">
              <span className="text-sm text-steel">À partir de</span>
              <span className="font-heading text-2xl font-bold text-pulse">150 € / mois</span>
            </div>
          </div>
          <Link
            to="/reserver"
            search={{ type: "bilan" }}
            className="mt-8 inline-flex items-center justify-center rounded-md bg-pulse px-6 py-4 font-heading text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-pulse/85"
          >
            Réserver mon bilan initial
          </Link>
        </div>
      </div>
      <FormulaCheckout formula={selected} onClose={() => setSelected(null)} />
    </section>
  );
}