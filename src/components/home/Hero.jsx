import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { IMAGES, STATS } from "@/lib/site-data";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-background text-ink">
      <Image
        src={IMAGES.hero}
        alt="Athlète en silhouette sur une machine Hammer Strength, enseigne néon rouge dans une salle sombre"
        className="absolute inset-0 h-full w-full md:hidden"
        fittingType="fill"
        focalPointX={0.5}
        focalPointY={0.45}
      />
      <Image
        src={IMAGES.heroWide}
        alt="Athlète en silhouette sur une machine Hammer Strength, enseigne néon rouge dans une salle sombre"
        className="absolute inset-0 hidden h-full w-full md:block"
        fittingType="fill"
        focalPointX={0.55}
        focalPointY={0.5}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-background/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-background/45" />

      <div className="shell relative flex min-h-[540px] flex-col justify-center gap-9 py-12 md:min-h-[600px] md:gap-12 md:py-16">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-ink/60 md:text-[11px]">
          <span className="h-1.5 w-1.5 shrink-0 bg-pulse" />
          Coaching en ligne · Paris 11e ou à distance · Suivi nutritionnel
        </div>

        <div className="animate-rise">
          <h1 className="font-display text-[clamp(2.2rem,7.4vw,5.6rem)] uppercase leading-[0.88] tracking-[-0.025em]">
            <span className="block">L’architecture</span>
            <span className="block text-right text-ink/40">de vos résultats</span>
          </h1>
          <div className="mt-8 grid gap-7 border-t border-ink/15 pt-6 md:grid-cols-[1.1fr_auto] md:items-end md:gap-10">
            <p className="max-w-md text-[15px] leading-relaxed text-ink/70 md:text-[16px]">
              Un plan de charge, une exécution, une récupération — et un suivi nutritionnel pour ancrer les résultats.
              Coaching en ligne, en studio à Paris ou à distance : chaque séance est écrite pour faire progresser un
              corps précis, du premier squat à la compétition.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/reserver"
                className="group inline-flex min-h-[44px] items-center gap-3 rounded-md bg-pulse px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white transition-colors hover:bg-pulse/85"
              >
                Réserver le bilan offert
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <Link
                to="/"
                hash="offres"
                className="inline-flex min-h-[44px] items-center rounded-md border border-pulse/60 px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.22em] text-pulse transition-colors hover:bg-pulse hover:text-white"
              >
                Coaching sur mesure
              </Link>
              <Link
                to="/programmes"
                className="inline-flex min-h-[44px] items-center rounded-md border border-ink/30 px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.22em] text-ink/80 transition-colors hover:border-ink hover:text-ink"
              >
                Voir les programmes
              </Link>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-4 border-t border-ink/15 pt-5">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dt className="font-display text-xl leading-none md:text-2xl">{stat.value}</dt>
              <dd className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ink/45 md:text-[10px]">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}