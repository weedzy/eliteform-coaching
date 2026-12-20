import { createFileRoute, Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { listPrograms } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/programmes/")({
  head: () => ({
    meta: [
      { title: "Programmes d’entraînement — ÉLAN" },
      {
        name: "description",
        content:
          "Programmes d’entraînement écrits par le coach : force, endurance, longévité. Fiches de séance détaillées, tableau de charges et suivi.",
      },
    ],
  }),
  loader: () => listPrograms(),
  component: ProgramsPage,
});

function ProgramsPage() {
  const programs = Route.useLoaderData();

  return (
    <>
      <section className="border-b border-line bg-background text-ink">
        <div className="shell py-10 md:py-14">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-ink/50">
            <span className="h-1.5 w-1.5 bg-pulse" />
            Programmes numériques
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-[1.1fr_0.9fr] md:items-end md:gap-10">
            <h1 className="font-display text-[clamp(1.8rem,4.6vw,3.2rem)] uppercase leading-[0.94]">
              S’entraîner seul,
              <br />
              <span className="text-ink/40">mais pas sans plan</span>
            </h1>
            <p className="max-w-md text-[14px] leading-relaxed text-ink/65 md:border-l md:border-line md:pl-8">
              Chaque programme est un cycle complet : semaines détaillées, charges cibles, fiches de séance et tests de
              progression. Paiement unique, accès immédiat dans votre espace.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="shell section-pad">
          {programs.length === 0 ? (
            <p className="border border-line bg-card p-6 text-[14px] text-ink/60">
              Les programmes arrivent très bientôt. En attendant, réservez un bilan pour construire votre plan sur mesure.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map((program) => (
                <Link
                  key={program.id}
                  to="/programmes/$programId"
                  params={{ programId: program.id }}
                  className="group flex flex-col overflow-hidden rounded-md border border-line bg-card transition-colors hover:border-ink/30"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-mist">
                    {program.image_url ? (
                      <Image
                        src={program.image_url}
                        alt={`Programme ${program.name}`}
                        className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]"
                        fittingType="fill"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-steel">
                        <span>{program.weeks} semaines</span>
                        <span>{program.level}</span>
                      </div>
                      <h2 className="mt-2 font-display text-lg uppercase leading-tight text-ink">{program.name}</h2>
                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink/60">{program.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                      <span className="font-display text-base text-ink">{program.price} €</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60 transition-colors group-hover:text-pulse">
                        Voir →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}