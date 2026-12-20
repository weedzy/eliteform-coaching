import { useEffect } from "react";

/**
 * Applique le thème sombre depuis les préférences du système, côté client uniquement.
 * Le HTML rendu par le serveur n'est jamais modifié : la classe `dark` est posée
 * après l'hydratation, puis mise à jour quand la préférence change.
 */
export default function ThemeInitializer() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", media.matches);

    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return null;
}