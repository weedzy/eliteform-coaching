import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import BuyProgram from "@/components/programs/BuyProgram";
import BackButton from "@/components/site/BackButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const SPECS = [
  ["Durée", (program) => `${program.weeks} semaines`],
  ["Rythme", (program) => `${program.sessions_per_week} séances / sem.`],
  ["Niveau", (program) => program.level],
];

function ProgramPage() {
  const program = Route.useLoaderData();

  return (
    <section className="bg-paper">
      <div className="shell py-6 md:py-8">
        <div className="flex flex-wrap items-center gap-4">
          <BackButton />
          <Link
            to="/programmes"
            className="inline-flex min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50 transition-colors hover:text-pulse"
          >
            ← Tous les programmes
          </Link>
        </div>
      </div>

      <div className="shell grid gap-6 pb-12 md:pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-12">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-mist">
            {program.image_url ? (
              <Image
                src={program.image_url}
                alt={`Programme ${program.name}`}
                className="h-full w-full"
                fittingType="fill"
              />
            ) : null}
          </div>

          <div className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-3">
            {SPECS.map(([label, value]) => (
              <div key={label} className="bg-paper px-4 py-3">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">{label}</div>
                <div className="mt-1 font-display text-[15px] text-ink">{value(program)}</div>
              </div>
            ))}
          </div>

          <Tabs defaultValue="program" className="mt-5">
            <TabsList className="h-auto w-full justify-start rounded-md bg-mist p-1">
              <TabsTrigger
                value="program"
                className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-steel data-[state=active]:bg-paper data-[state=active]:text-ink"
              >
                Le programme
              </TabsTrigger>
              {program.includes?.length ? (
                <TabsTrigger
                  value="includes"
                  className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-steel data-[state=active]:bg-paper data-[state=active]:text-ink"
                >
                  Ce qui est inclus
                </TabsTrigger>
              ) : null}
            </TabsList>

            <TabsContent value="program" className="mt-3">
              <p className="max-w-2xl text-[15px] leading-relaxed text-ink/65">{program.description}</p>
            </TabsContent>

            {program.includes?.length ? (
              <TabsContent value="includes" className="mt-3">
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {program.includes.map((item) => (
                    <li key={item} className="flex gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/60">
                      <span className="text-pulse">—</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </TabsContent>
            ) : null}
          </Tabs>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-md border border-line bg-card p-5 md:p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-steel">Programme complet</div>
            <h1 className="mt-2 font-display text-[clamp(1.5rem,3vw,2.1rem)] uppercase leading-[0.96] text-ink">
              {program.name}
            </h1>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-3xl leading-none text-ink">{program.price} €</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel">paiement unique</span>
            </div>
            <BuyProgram program={program} />
            <p className="mt-3 font-mono text-[10px] leading-relaxed uppercase tracking-[0.12em] text-steel">
              Accès immédiat après règlement · Accompagnement par email inclus
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}