import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { BRAND } from "@/lib/site-data";

const NAV = [
  { label: "Offres", hash: "/#offres" },
  { label: "Programmes", to: "/programmes" },
  { label: "Méthode", hash: "/#methode" },
  { label: "Le coach", hash: "/#coach" },
  { label: "Contact", hash: "/#contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();

  return (
    <header className="safe-top sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="shell flex h-16 items-center justify-between gap-6">
        <Link to="/" className="flex items-baseline gap-2" onClick={() => setOpen(false)}>
          <span className="font-display text-xl uppercase leading-none tracking-[-0.02em] text-ink">{BRAND.name}</span>
          <span className="hidden font-mono text-[9px] uppercase tracking-[0.3em] text-steel sm:block">
            {BRAND.tagline}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70 transition-colors hover:text-pulse"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.hash}
                className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70 transition-colors hover:text-pulse"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {!isLoadingAuth && isAuthenticated ? (
            <Link
              to="/compte"
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70 transition-colors hover:text-pulse"
            >
              Mon espace
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => navigateToLogin()}
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70 transition-colors hover:text-pulse"
            >
              Connexion
            </button>
          )}
          <Link
            to="/reserver"
            className="bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse hover:text-white"
          >
            Réserver
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center border border-line text-ink md:hidden"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-line bg-paper md:hidden">
          <nav className="shell flex flex-col py-2">
            {NAV.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="border-b border-line/70 py-4 font-mono text-[11px] uppercase tracking-[0.22em] text-ink/80"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.hash}
                  onClick={() => setOpen(false)}
                  className="border-b border-line/70 py-4 font-mono text-[11px] uppercase tracking-[0.22em] text-ink/80"
                >
                  {item.label}
                </a>
              )
            )}
            {!isLoadingAuth && isAuthenticated ? (
              <Link
                to="/compte"
                onClick={() => setOpen(false)}
                className="border-b border-line/70 py-4 font-mono text-[11px] uppercase tracking-[0.22em] text-ink/80"
              >
                Mon espace
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigateToLogin();
                }}
                className="border-b border-line/70 py-4 text-left font-mono text-[11px] uppercase tracking-[0.22em] text-ink/80"
              >
                Connexion
              </button>
            )}
            <Link
              to="/reserver"
              onClick={() => setOpen(false)}
              className="my-4 bg-pulse px-5 py-4 text-center font-mono text-[11px] uppercase tracking-[0.22em] text-white"
            >
              Réserver une séance
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}