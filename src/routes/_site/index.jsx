import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import Disciplines from "@/components/home/Disciplines";
import Audience from "@/components/home/Audience";
import Method from "@/components/home/Method";
import Proof from "@/components/home/Proof";
import Coach from "@/components/home/Coach";
import Gallery from "@/components/home/Gallery";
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
      <CoachingPricing />
      <ProgramsTeaser programs={programs} />

      <section className="border-b border-line bg-mist">
        <div className="shell grid gap-4 py-8 md:grid-cols-[auto_1fr] md:items-baseline md:gap-10 md:py-9">
          <div className="flex flex-col gap-1.5">
            <span className="kicker text-ink/40">La promesse</span>
            <p className="font-display text-[clamp(1.25rem,2.6vw,1.9rem)] uppercase leading-[1.05] text-ink">
              À votre rythme, vers vos objectifs.
            </p>
          </div>
          <p className="max-w-2xl text-[14px] leading-relaxed text-ink/60 md:border-l md:border-line md:pl-10">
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
      <Gallery />
      <Faq />
      <Contact />
    </>
  );
}