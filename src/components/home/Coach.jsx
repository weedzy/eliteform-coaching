import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/site-data";

const CREDENTIALS = [
  ["BPJEPS AGFF", "Diplôme d’État"],
  ["NSCA — CSCS", "Force & conditionnement"],
  ["Périodisation", "RPE & gestion de la fatigue"],
];

export default function Coach() {
  return (
    <section id="coach" className="border-b border-line bg-paper">
      <div className="shell section-pad">
        <div className="grid gap-6 lg:grid-cols-[0.62fr_1.38fr] lg:items-start lg:gap-12">
          <div className="relative aspect-[16/10] overflow-hidden bg-mist lg:aspect-[3/4]">
            <Image
              src={IMAGES.coach}
              alt="Yann, coach, en séance sur une machine Hammer Strength dans une salle éclairée de néon rouge"
              className="h-full w-full"
              fittingType="fill"
              focalPointX={0.5}
              focalPointY={0.5}
            />
          </div>

          <div>
            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 bg-pulse" />
              <span className="kicker">Le coach · Yann</span>
            </div>
            <h2 className="mt-3 font-display text-[clamp(1.5rem,3.4vw,2.4rem)] uppercase leading-[0.96] text-ink">
              Le corps n’est pas une machine.<br />
              <span className="text-ink/40">Il se construit comme un ouvrage.</span>
            </h2>
            <div className="mt-5 grid gap-3 text-[14px] leading-relaxed text-ink/65 md:grid-cols-2 md:gap-x-8">
              <p>
                Je m’appelle Yann. Douze ans que je passe mes journées à côté d’une barre : d’abord en club
                d’athlétisme, puis en préparation physique individuelle, en présentiel à Paris et à distance.
              </p>
              <p>
                Ma conviction n’a pas bougé. La plupart des abandons ne viennent pas d’un manque de volonté, mais d’un
                plan mal écrit. Mon travail consiste à écrire ce plan, à le tenir avec vous, et à le corriger dès que
                votre corps répond différemment.
              </p>
              <p className="md:col-span-2">
                Je ne promets pas de transformation en quatre semaines. Je promets des séances utiles, une progression
                lisible et des décisions justifiées — charge par charge.
              </p>
            </div>

            <dl className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-3">
              {CREDENTIALS.map(([title, subtitle]) => (
                <div key={title} className="bg-paper px-4 py-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink">{title}</dt>
                  <dd className="mt-0.5 text-[12px] leading-snug text-steel">{subtitle}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}