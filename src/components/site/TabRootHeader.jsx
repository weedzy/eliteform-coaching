import { BRAND } from "@/lib/site-data";
import { useIsNativeApp } from "@/lib/nativeApp";

/**
 * Nom de la marque en haut des écrans racines d'onglets, à la place du bouton retour.
 * Ne s'affiche que dans l'application installée.
 */
export default function TabRootHeader({ className = "" }) {
  const native = useIsNativeApp();

  if (!native) return null;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="h-1.5 w-1.5 bg-pulse" />
      <span className="font-display text-2xl uppercase leading-none tracking-[-0.02em] text-ink">{BRAND.name}</span>
    </div>
  );
}