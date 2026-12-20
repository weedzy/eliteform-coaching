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
      <section className="border-b border-line bg-ink text-paper">
        <div className="shell py-16 md:py-24">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-paper/50">
            <span className="h-1.5 w-1.5 bg-pulse" />
            Programmes numériques
          </div>
          <h1 className="mt-6 max-w-3xl font-display text-[clamp(2rem,5.6vw,4.4rem)] uppercase leading-[0.92]">
            S’entraîner seul,<br />
            <span className="text-paper/45">mais pas sans plan</span>
          </h1>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-paper/65">
            Chaque programme est un cycle complet : semaines détaillées, charges cibles, fiches de séance et tests de
            progression. Paiement unique, accès immédiat dans votre espace.
          </p>
        </div>
      </section>

      <section className="bg-paper">
        <div className="shell py-16 md:py-24">
          {programs.length === 0 ? (
            <p className="border border-line bg-white p-8 text-[15px] text-ink/60">
              Les programmes arrivent très bientôt. En attendant, réservez un bilan pour construire votre plan sur mesure.
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {programs.map((program) => (
                <Link
                  key={program.id}
                  to="/programmes/$programId"
                  params={{ programId: program.id }}
                  className="group flex flex-col overflow-hidden rounded-md border border-line bg-white transition-colors hover:border-ink/30"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-ink">
                    {program.image_url ? (
                      <Image
                        src={program.image_url}
                        alt={`Programme ${program.name}`}
                        className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]"
                        fittingType="fill"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-steel">
                        <span>{program.weeks} semaines</span>
                        <span>{program.level}</span>
                      </div>
                      <h2 className="mt-3 font-display text-xl uppercase leading-tight text-ink">{program.name}</h2>
                      <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-ink/60">{program.description}</p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                      <span className="font-display text-lg text-ink">{program.price} €</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60 transition-colors group-hover:text-pulse">
                        Voir le programme →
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