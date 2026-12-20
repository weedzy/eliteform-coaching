import { useEffect } from "react";
import { isNativeApp } from "@/lib/nativeApp";

/**
 * Pose la classe `native-app` sur <html> dans l'application installée seulement.
 * Tous les styles natifs (overscroll, sélection, cibles tactiles, transitions)
 * sont limités à cette classe, donc le site web reste inchangé.
 */
export default function NativeAppClass() {
  useEffect(() => {
    if (isNativeApp()) document.documentElement.classList.add("native-app");
  }, []);
  return null;
}