import { useRouterState } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import NativeTabBar from "@/components/site/NativeTabBar";
import AssistantWidget from "@/components/assistant/AssistantWidget";
import { useIsNativeApp } from "@/lib/nativeApp";

export default function SiteLayout({ children }) {
  const native = useIsNativeApp();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className={`flex min-h-screen flex-col bg-paper ${native ? "native-content-space" : ""}`}>
      <SiteHeader />
      <main key={native ? pathname : "web"} className={`flex-1 ${native ? "native-push" : ""}`}>
        {children}
      </main>
      <SiteFooter />
      {native ? <NativeTabBar /> : <AssistantWidget />}
    </div>
  );
}