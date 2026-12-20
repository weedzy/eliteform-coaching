import { Image } from "@/components/ui/image";
import SectionHead from "@/components/site/SectionHead";
import { IMAGES, METHOD_STEPS } from "@/lib/site-data";

export default function Method() {
  return (
    <section id="methode" className="border-b border-line bg-paper">
      <div className="shell section-pad">
        <SectionHead
          index="03"
          kicker="La méthode"
          title="Quatre temps, répétés jusqu’à ce que ça tienne"
          description="Pas de séance improvisée, pas de programme photocopié. Un cycle de quatre semaines, mesuré puis réécrit."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
          <div className="relative aspect-[16/10] overflow-hidden bg-mist lg:aspect-[3/4] lg:self-start">
            <Image
              src={IMAGES.barbell}
              alt="Yann à l’entraînement sur une machine Hammer Strength, néon rouge dans une salle sombre"
              className="h-full w-full"
              fittingType="fill"
              focalPointX={0.5}
              focalPointY={0.5}
            />
            <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-4 font-mono text-[9px] uppercase tracking-[0.22em] text-paper/70">
              <span>Densité · Tension · Contrôle</span>
              <span className="text-pulse">Fig. 01</span>
            </div>
          </div>

          <ol className="divide-y divide-line border-y border-line">
            {METHOD_STEPS.map((step) => (
              <li key={step.n} className="grid gap-1.5 py-4 md:grid-cols-[64px_1fr] md:gap-6 md:py-5">
                <span className="font-display text-2xl leading-none text-pulse/90">{step.n}</span>
                <div>
                  <h3 className="font-display text-base uppercase leading-tight text-ink md:text-lg">{step.title}</h3>
                  <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-ink/60">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}