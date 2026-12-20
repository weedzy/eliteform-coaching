import SectionHead from "@/components/site/SectionHead";
import { OFFERS } from "@/lib/site-data";

export default function Offers() {
  return (
    <section id="offres" className="border-b border-line bg-white">
      <div className="shell py-20 md:py-28">
        <SectionHead
          index="06"
          kicker="Formules"
          title="Le coaching, à la séance ou au cycle"
          description="Toutes les formules incluent le bilan initial et l’accès à votre espace de suivi. Aucun engagement de durée sur les séances à l’unité."
        />

        <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {OFFERS.map((offer) => (
            <article
              key={offer.id}
              className={`flex flex-col justify-between p-6 md:p-7 ${
                offer.featured ? "bg-ink text-paper" : "bg-white text-ink"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg uppercase leading-tight">{offer.name}</h3>
                  {offer.featured ? (
                    <span className="shrink-0 rounded-sm bg-mist px-2 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-ink">
                      Populaire
                    </span>
                  ) : null}
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="font-display text-3xl leading-none">{offer.price}</span>
                  <span
                    className={`font-mono text-[9px] uppercase tracking-[0.16em] ${
                      offer.featured ? "text-paper/50" : "text-steel"
                    }`}
                  >
                    {offer.unit}
                  </span>
                </div>
                <p className={`mt-4 text-[14px] leading-relaxed ${offer.featured ? "text-paper/65" : "text-ink/60"}`}>
                  {offer.text}
                </p>
                <ul className={`mt-6 space-y-2 border-t pt-4 ${offer.featured ? "border-paper/15" : "border-line"}`}>
                  {offer.features.map((feature) => (
                    <li
                      key={feature}
                      className={`flex gap-2 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        offer.featured ? "text-paper/60" : "text-ink/60"
                      }`}
                    >
                      <span className="text-pulse">—</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={`/reserver?type=${offer.id}`}
                className={`mt-8 block px-4 py-3 text-center font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  offer.featured
                    ? "bg-paper text-ink hover:bg-pulse hover:text-white"
                    : "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper"
                }`}
              >
                Réserver
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}