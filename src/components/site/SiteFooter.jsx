import { Link } from "@tanstack/react-router";
import { BRAND } from "@/lib/site-data";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-background text-ink">
      <div className="shell py-10 md:py-12">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="font-display text-3xl uppercase leading-none tracking-[-0.02em]">{BRAND.name}</div>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-ink/55">
              Coaching sportif individuel. Force, endurance, longévité. À Paris et à distance.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink/40">Le site</h3>
            <ul className="mt-4 space-y-3 text-[14px]">
              <li>
                <Link to="/programmes" className="text-ink/70 transition-colors hover:text-pulse">
                  Programmes
                </Link>
              </li>
              <li>
                <Link to="/reserver" className="text-ink/70 transition-colors hover:text-pulse">
                  Réserver une séance
                </Link>
              </li>
              <li>
                <Link to="/" hash="offres" className="text-ink/70 transition-colors hover:text-pulse">
                  Formules & tarifs
                </Link>
              </li>
              <li>
                <Link to="/" hash="methode" className="text-ink/70 transition-colors hover:text-pulse">
                  La méthode
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink/40">Contact</h3>
            <ul className="mt-4 space-y-3 text-[14px] text-ink/70">
              <li>{BRAND.studio}</li>
              <li>
                <a href={`mailto:${BRAND.email}`} className="transition-colors hover:text-pulse">
                  {BRAND.email}
                </a>
              </li>
              {BRAND.hours.map((h) => (
                <li key={h} className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45">
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink/40">Informations</h3>
            <ul className="mt-4 space-y-3 text-[14px]">
              <li>
                <Link to="/mentions-legales" className="text-ink/70 transition-colors hover:text-pulse">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link to="/" hash="faq" className="text-ink/70 transition-colors hover:text-pulse">
                  Questions fréquentes
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-ink/15 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/35 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} {BRAND.name} — Tous droits réservés</span>
          <span>Conçu comme un plan de charge</span>
        </div>
      </div>
    </footer>
  );
}