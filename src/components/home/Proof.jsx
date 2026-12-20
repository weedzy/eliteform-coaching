import SectionHead from "@/components/site/SectionHead";
import { TESTIMONIALS } from "@/lib/site-data";

export default function Proof() {
  return (
    <section className="border-b border-line bg-card text-ink">
      <div className="shell section-pad">
        <SectionHead
          index="04"
          kicker="Preuves"
          title="Des chiffres, pas des promesses"
          description="Trois suivis parmi les deux cent quarante menés depuis 2014. Les prénoms ont été modifiés, les mesures non."
        />

        <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure key={item.name} className="flex flex-col justify-between bg-card p-5 md:p-6">
              <div>
                <div className="font-display text-2xl leading-none text-pulse md:text-3xl">{item.metric}</div>
                <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-ink/45">
                  {item.metricLabel}
                </div>
                <blockquote className="mt-4 text-[14px] leading-relaxed text-ink/70">« {item.quote} »</blockquote>
              </div>
              <figcaption className="mt-4 border-t border-line pt-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink">{item.name}</div>
                <div className="mt-1 text-[12px] text-ink/45">{item.detail}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}