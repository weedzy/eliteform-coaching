import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/site/BackButton";
import { BRAND } from "@/lib/site-data";

export const Route = createFileRoute("/_site/mentions-legales")({
  head: () => ({ meta: [{ title: "Mentions légales — ÉLAN" }] }),
  component: LegalPage,
});

function LegalPage() {
  return (
    <section className="bg-paper">
      <div className="shell max-w-3xl py-16 md:py-24">
        <BackButton className="mb-8" />
        <h1 className="font-display text-[clamp(1.8rem,4vw,2.8rem)] uppercase leading-tight text-ink">
          Mentions légales
        </h1>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-ink/70">
          <div>
            <h2 className="font-display text-base uppercase text-ink">Éditeur du site</h2>
            <p className="mt-2">
              {BRAND.name} — coaching sportif. {BRAND.studio}. Contact : {BRAND.email}. Numéro d’identification
              d’entreprise (SIRET) à compléter par l’éditeur du site.
            </p>
          </div>

          <div>
            <h2 className="font-display text-base uppercase text-ink">Activité</h2>
            <p className="mt-2">
              Prestations de coaching sportif en présentiel et à distance, vente de programmes d’entraînement numériques.
              Les conseils délivrés ne remplacent pas un avis médical : en cas de pathologie, consultez un professionnel
              de santé avant de commencer.
            </p>
          </div>

          <div>
            <h2 className="font-display text-base uppercase text-ink">Données personnelles</h2>
            <p className="mt-2">
              Les informations transmises via les formulaires (nom, email, téléphone, objectifs) servent uniquement à
              répondre aux demandes et à organiser les séances. Elles ne sont ni revendues ni cédées. Vous pouvez demander
              leur suppression à tout moment en écrivant à {BRAND.email}.
            </p>
          </div>

          <div>
            <h2 className="font-display text-base uppercase text-ink">Conditions de réservation</h2>
            <p className="mt-2">
              Les séances réservées peuvent être annulées sans frais jusqu’à 24 heures avant le créneau, depuis l’espace
              personnel. En deçà, la séance reste due.
            </p>
          </div>

          <div>
            <h2 className="font-display text-base uppercase text-ink">Propriété intellectuelle</h2>
            <p className="mt-2">
              Les programmes, textes et visuels du site sont protégés. Toute reproduction ou diffusion, même partielle,
              est interdite sans autorisation écrite.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}