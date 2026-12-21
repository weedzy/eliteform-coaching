import { createFileRoute, Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { BRAND, IMAGES, STATS, TESTIMONIALS } from "@/lib/site-data";

// Page d'arrivée dédiée aux campagnes payantes : aucun menu, aucun lien de pied
// de page, un seul appel à l'action. Le site complet reste sur "/".
const POINTS = [
  { n: "01", title: "30 minutes", text: "En studio Paris 11e ou en visio, selon ce qui vous arrange." },
  { n: "02", title: "Votre point de départ", text: "Objectifs, contraintes, historique de blessures, disponibilités." },
  { n: "03", title: "Feuille de route écrite", text: "Vous repartez avec un plan clair, même sans poursuivre." },
];

export const Route = createFileRoute("/bilan-offert")({
  head: () => ({
    meta: [
      { title: "Bilan découverte offert — ÉLAN Coaching sportif" },
      {
        name: "description",
        content:
          "30 minutes offertes avec un coach, en studio à Paris 11e ou en visio, pour cadrer votre objectif et repartir avec une feuille de route écrite.",
      },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: AdLandingPage,
});

function AdLandingPage() {
  const testimonial = TESTIMONIALS[2];

  return (
    <main className="min-h-screen bg-background text-ink">
      <div className="shell flex items-center justify-between gap-4 border-b border-line py-5">
        <span className="font-display text-xl uppercase leading-none tracking-[-0.02em]">{BRAND.name}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">
          Bilan découverte · 30 min · offert
        </span>
      </div>

      <section className="relative isolate overflow-hidden border-b border-line">
        <Image
          src={IMAGES.heroWide}
          alt="Athlète en séance de coaching au studio, à Paris"
          className="absolute inset-0 h-full w-full"
          fittingType="fill"
          focalPointX={0.55}
          focalPointY={0.45}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />

        <div className="shell relative flex flex-col justify-center gap-8 py-12 md:min-h-[560px] md:py-20">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-ink/60">
            <span className="h-1.5 w-1.5 shrink-0 bg-pulse" />
            Coaching individuel · Paris 11e &amp; à distance
          </div>

          <h1 className="max-w-3xl font-display text-[clamp(2rem,6.4vw,4.4rem)] uppercase leading-[0.9] tracking-[-0.02em]">
            Le bilan découverte
            <span className="block text-ink/40">offert</span>
          </h1>

          <p className="max-w-lg text-[15px] leading-relaxed text-ink/70 md:text-[16px]">
            30 minutes avec votre coach pour savoir par où commencer : votre objectif, votre niveau réel, votre agenda.
            Sans engagement et sans paiement.
          </p>

          <p className="max-w-lg border-l-2 border-pulse pl-4 text-[14px] leading-relaxed text-ink/60">
            Coaching en ligne, en studio à Paris ou à distance — avec un suivi nutritionnel pour accompagner vos
            résultats.
          </p>

          <ul className="grid max-w-2xl gap-4 border-y border-ink/15 py-5 sm:grid-cols-3">
            {POINTS.map((point) => (
              <li key={point.n}>
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-pulse">{point.n}</span>
                <p className="mt-1.5 font-heading text-[14px] font-semibold text-ink">{point.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink/55">{point.text}</p>
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Link
              to="/reserver"
              className="group inline-flex min-h-[48px] items-center gap-3 rounded-md bg-pulse px-7 py-4 font-mono text-[11px] uppercase tracking-[0.22em] text-white transition-colors hover:bg-pulse/85"
            >
              Réserver mon bilan offert
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/40">
              Créneau confirmé · aucune carte demandée
            </span>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-mist">
        <div className="shell grid gap-8 py-10 md:grid-cols-[1.4fr_1fr] md:items-center md:py-12">
          <blockquote>
            <p className="text-[15px] leading-relaxed text-ink/75">« {testimonial.quote} »</p>
            <footer className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/40">
              {testimonial.name} · {testimonial.detail}
            </footer>
          </blockquote>

          <dl className="grid grid-cols-3 gap-4 border-t border-line pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-xl leading-none md:text-2xl">{stat.value}</dt>
                <dd className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="shell flex flex-col gap-2 py-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/30 md:flex-row md:items-center md:justify-between">
        <span>
          © {new Date().getFullYear()} {BRAND.name}
        </span>
        <Link to="/mentions-legales" className="transition-colors hover:text-pulse">
          Mentions légales
        </Link>
      </footer>
    </main>
  );
}