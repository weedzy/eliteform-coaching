import { ChevronLeft } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import { useIsNativeApp } from "@/lib/nativeApp";

export default function BackButton({ className = "" }) {
  const router = useRouter();
  const native = useIsNativeApp();

  if (!native) return null;

  const goBack = () => {
    const history = router.history;
    if (typeof history.canGoBack === "function" && history.canGoBack()) history.back();
    else router.navigate({ to: "/" });
  };

  return (
    <button
      type="button"
      onClick={goBack}
      className={`inline-flex min-h-[44px] select-none items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-card-foreground transition-colors hover:border-pulse hover:text-pulse ${className}`}
    >
      <ChevronLeft className="h-4 w-4" />
      Retour
    </button>
  );
}