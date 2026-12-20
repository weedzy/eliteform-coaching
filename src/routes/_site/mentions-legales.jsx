import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/site/BackButton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BRAND } from "@/lib/site-data";

export const Route = createFileRoute("/_site/mentions-legales")({
  head: () => ({ meta: [{ title: "Mentions légales — ÉLAN" }] }),
  component: LegalPage,
});

const SECTIONS = [
  {
    title: "Éditeur du site",
    text: `${BRAND.name} — coaching sportif. ${BRAND.studio}. Contact : ${BRAND.email}. Numéro d’identification d’entreprise (SIRET) à compléter par l’éditeur du site.`,
  },
  {
    title: "Activité",
    text: "Prestations de coaching sportif en présentiel et à distance, vente de programmes d’entraînement numériques. Les conseils délivrés ne remplacent pas un avis médical : en cas de pathologie, consultez un professionnel de santé avant de commencer.",
  },
  {
    title: "Données personnelles",
    text: `Les informations transmises via les formulaires (nom, email, téléphone, objectifs) servent uniquement à répondre aux demandes et à organiser les séances. Elles ne sont ni revendues ni cédées. Vous pouvez demander leur suppression à tout moment en écrivant à ${BRAND.email}.`,
  },
  {
    title: "Conditions de réservation",
    text: "Les séances réservées peuvent être annulées sans frais jusqu’à 24 heures avant le créneau, depuis l’espace personnel. En deçà, la séance reste due.",
  },
  {
    title: "Propriété intellectuelle",
    text: "Les programmes, textes et visuels du site sont protégés. Toute reproduction ou diffusion, même partielle, est interdite sans autorisation écrite.",
  },
];

function LegalPage() {
  return (
    <section className="bg-paper">
      <div className="shell max-w-3xl py-10 md:py-14">
        <BackButton className="mb-6" />
        <h1 className="font-display text-[clamp(1.5rem,3.4vw,2.2rem)] uppercase leading-tight text-ink">
          Mentions légales
        </h1>

        <Accordion type="single" collapsible className="mt-6 border-t border-line">
          {SECTIONS.map((section, index) => (
            <AccordionItem key={section.title} value={`section-${index}`} className="border-b border-line">
              <AccordionTrigger className="py-3.5 text-left font-display text-[14px] uppercase text-ink hover:no-underline md:text-[15px]">
                {section.title}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-[14px] leading-relaxed text-ink/70">{section.text}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}