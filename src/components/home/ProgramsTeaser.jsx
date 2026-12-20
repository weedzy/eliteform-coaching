import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import SectionHead from "@/components/site/SectionHead";

export default function ProgramsTeaser({ programs }) {
  const list = (programs || []).slice(0, 3);

  return (
    <section className="border-b border-line bg-paper">
      <div className="shell py-20 md:py-28">
        <SectionHead
          index="07"
          kicker="Programmes"
          title="S’entraîner seul, mais pas sans plan"
          description="Trois programmes numériques écrits par le coach, à suivre à votre rythme. Paiement unique, accès immédiat dans votre espace."
          action={
            <Link
              to="/programmes"
              className="inline-flex border border-ink/20 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              Tous les programmes
            </Link>
          }
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {list.map((program) => (
            <Link
              key={program.id}
              to="/programmes"
              className="group flex flex-col overflow-hidden rounded-md border border-line bg-card transition-colors hover:border-ink/30"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                <Image
                  src={program.image_url || program.image}
                  alt={`Programme ${program.name}`}
                  className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]"
                  fittingType="fill"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-steel">
                    <span>{program.weeks} semaines</span>
                    <span>{program.level}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl uppercase leading-tight text-ink">{program.name}</h3>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                  <span className="font-display text-lg text-ink">{program.price} €</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60 transition-colors group-hover:text-pulse">
                    Détails →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}