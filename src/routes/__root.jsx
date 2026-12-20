import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import NativeAppClass from "@/components/site/NativeAppClass";
import GoogleAdsSignup from "@/components/site/GoogleAdsSignup";
import ThemeInitializer from "@/components/site/ThemeInitializer";
import { AuthProvider } from "@/lib/AuthContext";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";

// Google Ads : bootstrap gtag au niveau module, avant tout rendu, pour qu'une
// conversion déclenchée au montage (retour de paiement) ne soit jamais perdue.
if (typeof document !== 'undefined' && !window.__gads_loaded) {
  window.__gads_loaded = true;
  window.dataLayer = window.dataLayer || [];
  // Relais vers l'aperçu (iframe) : uniquement vers une origine de confiance,
  // jamais vers une page tierce qui aurait embarqué le site.
  const parentOrigin = (() => {
    try {
      if (window.self === window.top || !document.referrer) return null;
      const parent = new URL(document.referrer);
      const trusted = parent.origin === window.location.origin || /(^|\.)base44\.(app|com)$/.test(parent.hostname);
      return trusted ? parent.origin : null;
    } catch (_e) {
      return null;
    }
  })();
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
    if (parentOrigin) {
      try {
        const args = Array.prototype.slice.call(arguments);
        const cmd = args[0];
        window.parent.postMessage({
          type: 'base44_gtag_event',
          event: {
            source: 'gtag',
            timestamp: new Date().toLocaleTimeString(),
            command: cmd,
            params: args.slice(1),
            type: cmd === 'event' ? (args[1] || 'event') : cmd,
          },
        }, parentOrigin);
      } catch (_e) { /* relay must not break gtag */ }
    }
  };
  const s = document.createElement('script');
  s.src = 'https://www.googletagmanager.com/gtag/js?id=AW-18645981728';
  s.async = true;
  document.head.appendChild(s);
  window.gtag('js', new Date());
  window.gtag('config', 'AW-18645981728', { send_page_view: false });
}

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "ÉLAN — Coaching sportif sur mesure" },
      { name: "description", content: "Coaching sportif individuel à Paris et à distance : force, endurance, longévité. Bilan offert, séances encadrées, programmes d'entraînement à télécharger." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Archivo+Black&family=JetBrains+Mono:wght@400;500&display=swap",
      },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  return (
    <AuthProvider>
      <Outlet />
      <NativeAppClass />
      <ThemeInitializer />
      <GoogleAdsSignup />
      <Toaster />
    </AuthProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}