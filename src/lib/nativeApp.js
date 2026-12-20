import { useEffect, useState } from "react";

const STORAGE_KEY = "b44_native_app";
let cached = null;

/**
 * Vrai uniquement dans l'application installée (App Store / Play Store).
 * Toujours faux dans un navigateur : le site web garde son apparence actuelle.
 */
export function isNativeApp() {
  if (typeof window === "undefined") return false;
  if (cached !== null) return cached;

  let flag = Boolean(window.base44App);
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("base44_native") === "1") {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
      flag = true;
    } else if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
      flag = true;
    }
  } catch {
    // stockage indisponible : on garde la détection par window.base44App
  }

  cached = flag;
  return cached;
}

export function nativePlatform() {
  if (typeof window === "undefined") return null;
  return window.base44App?.platform ?? null;
}

/**
 * Détection côté client uniquement : faux au rendu serveur et au premier rendu,
 * pour que le HTML hydraté corresponde toujours à celui du serveur.
 */
export function useIsNativeApp() {
  const [native, setNative] = useState(false);
  useEffect(() => {
    setNative(isNativeApp());
  }, []);
  return native;
}