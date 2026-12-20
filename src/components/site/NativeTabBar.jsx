import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarCheck, Dumbbell, Home, UserRound } from "lucide-react";

const TABS = [
  { label: "Accueil", to: "/", icon: Home },
  { label: "Programmes", to: "/programmes", icon: Dumbbell },
  { label: "Réserver", to: "/reserver", icon: CalendarCheck },
  { label: "Mon espace", to: "/compte", icon: UserRound },
];

export default function NativeTabBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`));

  return (
    <nav
      aria-label="Navigation de l’application"
      className="fixed inset-x-3 z-[60] flex items-stretch gap-1 rounded-2xl border border-line bg-paper/95 px-2 pt-2 shadow-[0_-10px_30px_rgba(36,60,80,0.14)] backdrop-blur-md lg:hidden"
      style={{ bottom: "8px", paddingBottom: "max(10px, calc(env(safe-area-inset-bottom, 0px) - 8px))" }}
    >
      {TABS.map((tab) => {
        const active = isActive(tab.to);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-[44px] flex-1 select-none flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
              active ? "bg-mist text-ink" : "text-steel"
            }`}
          >
            <Icon className={active ? "h-5 w-5 text-pulse" : "h-5 w-5"} strokeWidth={active ? 2.2 : 1.6} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}