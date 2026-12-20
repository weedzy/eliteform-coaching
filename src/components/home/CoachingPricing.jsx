import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { PricingCard } from "@/components/home/PricingCard";
import FormulaCheckout from "@/components/home/FormulaCheckout";
import FormulaDetails from "@/components/home/FormulaDetails";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const TABS = [
  ["base", "La base"],
  ["options", "Les options"],
  ["formules", "Les formules"],
  ["parcours", "Le parcours"],
];

function Kicker({ children }) {
  return (
    <div className="font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-pulse">{children}</div>
  );
}

function Title({ children }) {
  return (
    <h2 className="mt-2 font-heading text-[clamp(1.6rem,3.4vw,2.5rem)] font-bold uppercase leading-[1.02] text-ink">
      {children}
    </h2>
  );
}

function SubTitle({ children }) {
  return <h3 className="mt-1 mb-3.5 font-heading text-lg font-bold uppercase text-ink md:text-xl">{children}</h3>;
}

const tabTriggerClass =
  "px-3 py-2.5 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-steel transition-colors data-[state=active]:bg-paper data-[state=active]:text-ink";

export default function CoachingPricing() {
  const [selected, setSelected] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const choose = (formula) => {
    setDetailsOpen(false);
    setSelected(formula);
  };

  return (
    <section id="offres" className="border-b border-pulse bg-background text-ink">
      <div className="shell section-pad">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <Kicker>Coaching en ligne · Tarifs</Kicker>
            <Title>
              Ton coaching <span className="text-pulse">sur mesure</span>
            </Title>
            <div className="mt-3 h-1 w-16 bg-pulse" />
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/70">
              Un accompagnement construit selon tes objectifs, tes besoins et le niveau de suivi que tu souhaites. Tu ne
              paies pas pour des services dont tu n’as pas besoin.
            </p>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:flex-col lg:items-end lg:gap-0">
            <span className="font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-steel">À partir de</span>
            <span className="font-heading text-4xl font-bold leading-none text-pulse md:text-5xl">150 €</span>
            <span className="font-heading text-base font-bold uppercase text-ink">/ mois</span>
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-md border border-pulse px-5 py-2.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-pulse transition-colors hover:bg-pulse hover:text-white"
            >
              Voir les formules détaillées
            </button>
          </div>
        </div>

        <Tabs defaultValue="base" className="mt-8">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-md bg-mist p-1 sm:grid-cols-4">
            {TABS.map(([value, label]) => (
              <TabsTrigger key={value} value={value} className={tabTriggerClass}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="base" className="mt-5">
            <div className="max-w-2xl">
              <Kicker>01 — La base</Kicker>
              <SubTitle>Le socle de ton accompagnement</SubTitle>
              <PricingCard
                title="Programme personnalisé + suivi"
                price="150 €"
                unit="/ mois"
                groups={BASE_GROUPS}
                note="Idéal si tu veux un plan sur mesure et un coach qui suit ta progression de près."
              />
            </div>
          </TabsContent>

          <TabsContent value="options" className="mt-5">
            <Kicker>02 — Les options</Kicker>
            <SubTitle>Ajoute les options dont tu as besoin</SubTitle>
            <div className="grid gap-3 md:grid-cols-2">
              <PricingCard title="Suivi nutritionnel" price="+50 €" unit="/ mois" groups={NUTRITION} />
              <PricingCard title="Coaching individuel" price="+50 €" unit="/ séance" groups={INDIVIDUEL} />
            </div>
            <div className="mt-3 rounded-lg border border-pulse px-4 py-3.5">
              <div className="font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-pulse">
                Déjà inclus dans ton socle à 150 €
              </div>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                Ton programme personnalisé et ton suivi régulier : points de suivi, analyse et ajustements.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="formules" className="mt-5">
            <Kicker>03 — Les formules</Kicker>
            <SubTitle>Exemples d’accompagnement</SubTitle>
            <div className="hidden grid-cols-[150px_1fr_auto] items-center gap-4 px-4 pb-2 font-heading text-[10px] font-bold uppercase tracking-[0.24em] text-steel sm:grid">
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
                  className="grid w-full gap-1 rounded-lg border-l-4 border-pulse bg-card px-4 py-3 text-left transition-colors hover:bg-mist sm:grid-cols-[150px_1fr_auto] sm:items-center sm:gap-4"
                >
                  <div className="font-heading text-[15px] font-bold uppercase tracking-[0.08em] text-ink">
                    {formula.name.replace("Formule ", "")}
                  </div>
                  <div className="text-[13px] leading-snug text-steel">{formula.composition}</div>
                  <div className="font-heading text-base font-bold text-pulse sm:text-right">
                    {formatEuros(formula.price_cents)}
                    <span className="text-xs font-normal text-steel"> /mois</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setDetailsOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-pulse px-5 py-2.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-pulse transition-colors hover:bg-pulse hover:text-white"
              >
                Voir les formules détaillées
              </button>
              <p className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-steel">
                Clique sur une formule pour régler par carte bancaire
              </p>
            </div>
          </TabsContent>

          <TabsContent value="parcours" className="mt-5">
            <Kicker>Ton parcours</Kicker>
            <div className="mt-3.5 grid max-w-3xl gap-2.5 sm:grid-cols-2">
              {STEPS.map(([name, text], index) => (
                <div key={name} className="rounded-lg bg-card p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pulse font-heading text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="font-heading text-[15px] font-bold text-ink">{name}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-steel">{text}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-9 flex flex-col gap-5 rounded-lg border border-line bg-card p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <p className="font-heading text-[clamp(1.2rem,2.4vw,1.7rem)] font-bold uppercase leading-tight text-ink">
              Ton objectif. Tes besoins. <span className="text-pulse">Ton accompagnement.</span>
            </p>
            <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-steel">
              Chaque accompagnement est construit à partir de ton bilan initial afin de déterminer le niveau de
              programmation et de suivi le plus adapté à ta situation.
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
              <span className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-steel">À partir de</span>
              <span className="font-heading text-lg font-bold text-pulse">150 € / mois</span>
            </div>
          </div>
          <Link
            to="/reserver"
            search={{ type: "bilan" }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md bg-pulse px-6 py-3.5 font-heading text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-pulse/85"
          >
            Réserver mon bilan initial
          </Link>
        </div>
      </div>
      <FormulaDetails open={detailsOpen} onOpenChange={setDetailsOpen} onSelect={choose} />
      <FormulaCheckout formula={selected} onClose={() => setSelected(null)} />
    </section>
  );
}