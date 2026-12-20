import { Link } from "@tanstack/react-router";
import { BRAND } from "@/lib/site-data";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink text-paper">
      <div className="shell py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="font-display text-3xl uppercase leading-none tracking-[-0.02em]">{BRAND.name}</div>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-paper/55">
              Coaching sportif individuel. Force, endurance, longévité. À Paris et à distance.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-paper/40">Le site</h3>
            <ul className="mt-4 space-y-3 text-[14px]">
              <li>
                <Link to="/programmes" className="text-paper/70 transition-colors hover:text-pulse">
                  Programmes
                </Link>
              </li>
              <li>
                <Link to="/reserver" className="text-paper/70 transition-colors hover:text-pulse">
                  Réserver une séance
                </Link>
              </li>
              <li>
                <Link to="/" hash="offres" className="text-paper/70 transition-colors hover:text-pulse">
                  Formules & tarifs
                </Link>
              </li>
              <li>
                <Link to="/" hash="methode" className="text-paper/70 transition-colors hover:text-pulse">
                  La méthode
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-paper/40">Contact</h3>
            <ul className="mt-4 space-y-3 text-[14px] text-paper/70">
              <li>{BRAND.studio}</li>
              <li>
                <a href={`mailto:${BRAND.email}`} className="transition-colors hover:text-pulse">
                  {BRAND.email}
                </a>
              </li>
              {BRAND.hours.map((h) => (
                <li key={h} className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/45">
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-paper/40">Informations</h3>
            <ul className="mt-4 space-y-3 text-[14px]">
              <li>
                <Link to="/mentions-legales" className="text-paper/70 transition-colors hover:text-pulse">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link to="/" hash="faq" className="text-paper/70 transition-colors hover:text-pulse">
                  Questions fréquentes
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-paper/15 pt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/35 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} {BRAND.name} — Tous droits réservés</span>
          <span>Conçu comme un plan de charge</span>
        </div>
      </div>
    </footer>
  );
}