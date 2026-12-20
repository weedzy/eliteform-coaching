import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import BuyProgram from "@/components/programs/BuyProgram";
import BackButton from "@/components/site/BackButton";
import { getProgram } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/programmes/$programId")({
  loader: async ({ params }) => {
    const program = await getProgram({ data: { id: params.programId } });
    if (!program) throw notFound();
    return program;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.name} — Programme ÉLAN` : "Programme — ÉLAN" },
      { name: "description", content: loaderData?.description || "Programme d’entraînement ÉLAN." },
    ],
  }),
  component: ProgramPage,
});

function ProgramPage() {
  const program = Route.useLoaderData();

  return (
    <>
      <section className="border-b border-line bg-card">
        <div className="shell flex flex-wrap items-center gap-4 py-10">
          <BackButton />
          <Link
            to="/programmes"
            className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50 transition-colors hover:text-pulse"
          >
            ← Tous les programmes
          </Link>
        </div>
      </section>

      <section className="bg-paper">
        <div className="shell grid gap-10 py-12 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-mist">
              {program.image_url ? (
                <Image
                  src={program.image_url}
                  alt={`Programme ${program.name}`}
                  className="h-full w-full"
                  fittingType="fill"
                />
              ) : null}
            </div>

            <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
              <div className="bg-paper p-4">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Durée</div>
                <div className="mt-1 font-display text-base text-ink">{program.weeks} semaines</div>
              </div>
              <div className="bg-paper p-4">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Rythme</div>
                <div className="mt-1 font-display text-base text-ink">{program.sessions_per_week} séances / sem.</div>
              </div>
              <div className="bg-paper p-4">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Niveau</div>
                <div className="mt-1 font-display text-base text-ink">{program.level}</div>
              </div>
            </div>

            <div className="mt-10">
              <h2 className="font-display text-lg uppercase text-ink">Le programme</h2>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-ink/65">{program.description}</p>
            </div>

            {program.includes?.length ? (
              <div className="mt-8">
                <h2 className="font-display text-lg uppercase text-ink">Ce qui est inclus</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {program.includes.map((item) => (
                    <li key={item} className="flex gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/60">
                      <span className="text-pulse">—</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-line bg-card p-6 md:p-8">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-steel">Programme complet</div>
              <h1 className="mt-3 font-display text-[clamp(1.7rem,3.4vw,2.4rem)] uppercase leading-[0.95] text-ink">
                {program.name}
              </h1>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl leading-none text-ink">{program.price} €</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel">paiement unique</span>
              </div>
              <BuyProgram program={program} />
              <p className="mt-4 font-mono text-[10px] leading-relaxed uppercase tracking-[0.12em] text-steel">
                Accès immédiat après règlement · Accompagnement par email inclus
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}