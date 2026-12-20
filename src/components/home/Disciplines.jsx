import SectionHead from "@/components/site/SectionHead";
import { DISCIPLINES } from "@/lib/site-data";

export default function Disciplines() {
  return (
    <section className="border-b border-line bg-paper">
      <div className="shell section-pad">
        <SectionHead
          index="01"
          kicker="Le syllabus"
          title="Trois axes, un seul corps"
          description="Chaque objectif se construit sur les mêmes fondations. On choisit un axe dominant, jamais au détriment des deux autres."
        />

        <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {DISCIPLINES.map((item) => (
            <article
              key={item.name}
              className="group flex flex-col justify-between bg-paper p-5 transition-colors hover:bg-card md:p-6"
            >
              <div>
                <div className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.24em] text-steel">
                  <span>{item.code}</span>
                  <span>{item.tier}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl uppercase leading-none text-ink md:text-3xl">{item.name}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-ink/60">{item.text}</p>
              </div>
              <dl className="mt-6 space-y-1.5 border-t border-line pt-3.5">
                {item.specs.map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em]"
                  >
                    <dt className="text-steel">{k}</dt>
                    <dd className="text-right text-ink/80">{v}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}