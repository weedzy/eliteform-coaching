import { createFileRoute } from "@tanstack/react-router";
import BookingWizard from "@/components/booking/BookingWizard";
import TabRootHeader from "@/components/site/TabRootHeader";
import { BRAND } from "@/lib/site-data";

export const Route = createFileRoute("/_site/reserver")({
  validateSearch: (search) => ({
    type: typeof search?.type === "string" ? search.type : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Réserver une séance — ÉLAN" },
      {
        name: "description",
        content:
          "Réservez votre bilan découverte offert ou une séance de coaching à Paris ou en visio. Créneaux en temps réel.",
      },
    ],
  }),
  component: ReserverPage,
});

function ReserverPage() {
  const { type } = Route.useSearch();

  return (
    <section className="bg-paper">
      <div className="shell py-8 md:py-12">
        <TabRootHeader className="mb-6" />
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-steel">
              <span className="h-1.5 w-1.5 bg-pulse" />
              Réservation
            </div>
            <h1 className="mt-3 font-display text-[clamp(1.6rem,4vw,2.6rem)] uppercase leading-[0.96] text-ink">
              Trouvons <span className="text-ink/40">votre créneau</span>
            </h1>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink/65">
              Trois étapes, deux minutes. Le bilan découverte de 30 minutes est offert : on fait le point sur votre
              objectif, sans engagement.
            </p>

            <dl className="mt-5 space-y-2 border-t border-line pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
              <div className="flex justify-between gap-4">
                <dt>Studio</dt>
                <dd className="text-right text-ink/70">Paris 11e</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>À distance</dt>
                <dd className="text-right text-ink/70">Visio</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Annulation</dt>
                <dd className="text-right text-ink/70">Jusqu’à 24 h avant</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Contact</dt>
                <dd className="text-right normal-case tracking-normal text-ink/70">{BRAND.email}</dd>
              </div>
            </dl>
          </div>

          <BookingWizard initialType={type} />
        </div>
      </div>
    </section>
  );
}