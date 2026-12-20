import SectionHead from "@/components/site/SectionHead";
import { TESTIMONIALS } from "@/lib/site-data";

export default function Proof() {
  return (
    <section className="border-b border-line bg-card text-ink">
      <div className="shell py-20 md:py-28">
        <SectionHead
          index="04"
          kicker="Preuves"
          title="Des chiffres, pas des promesses"
          description="Trois suivis parmi les deux cent quarante menés depuis 2014. Les prénoms ont été modifiés, les mesures non."
        />

        <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure key={item.name} className="flex flex-col justify-between bg-card p-6 md:p-8">
              <div>
                <div className="font-display text-3xl leading-none text-pulse md:text-4xl">{item.metric}</div>
                <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.22em] text-ink/45">
                  {item.metricLabel}
                </div>
                <blockquote className="mt-8 text-[15px] leading-relaxed text-ink/70">« {item.quote} »</blockquote>
              </div>
              <figcaption className="mt-8 border-t border-line pt-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink">{item.name}</div>
                <div className="mt-1 text-[13px] text-ink/45">{item.detail}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}