import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import Disciplines from "@/components/home/Disciplines";
import Audience from "@/components/home/Audience";
import Method from "@/components/home/Method";
import Proof from "@/components/home/Proof";
import Coach from "@/components/home/Coach";
import CoachingPricing from "@/components/home/CoachingPricing";
import ProgramsTeaser from "@/components/home/ProgramsTeaser";
import Faq from "@/components/home/Faq";
import Contact from "@/components/home/Contact";
import { listPrograms } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "ÉLAN — Coaching sportif à Paris et à distance" },
      {
        name: "description",
        content:
          "Coaching sportif individuel : bilan offert, séances encadrées à Paris ou en visio, programmes d’entraînement à télécharger. À votre rythme, vers vos objectifs.",
      },
    ],
  }),
  loader: () => listPrograms(),
  component: HomePage,
});

function HomePage() {
  const programs = Route.useLoaderData();

  return (
    <>
      <Hero />

      <section className="border-b border-line bg-mist">
        <div className="shell flex flex-col items-center gap-4 py-12 text-center md:py-16">
          <span className="kicker text-ink/40">La promesse</span>
          <p className="font-display text-[clamp(1.5rem,4vw,2.75rem)] uppercase leading-[1.05] text-ink">
            À votre rythme, vers vos objectifs.
          </p>
          <p className="max-w-xl text-[15px] leading-relaxed text-ink/60">
            Aucun programme n’est écrit d’avance. On part de votre corps, de votre agenda et de votre vie — puis on
            avance, séance après séance, sans jamais forcer la machine.
          </p>
        </div>
      </section>

      <Disciplines />
      <Audience />
      <Method />
      <Proof />
      <Coach />
      <CoachingPricing />
      <ProgramsTeaser programs={programs} />
      <Faq />
      <Contact />
    </>
  );
}