# Paiement Stripe — formulaire intégré au site

Source unique de vérité du paiement par carte bancaire.

## Values to Replace

Aucune valeur à remplacer. Les trois paramètres `sample_only` (mode, return_url, line_items)
utilisent déjà des valeurs réelles de l'application, jamais des exemples :

| Champ | Valeur actuelle | Ce qu'il faut mettre |
|-------|-----------------|----------------------|
| mode | `payment` (programmes, séances) ou `subscription` (formules de coaching) | Déjà correct : dépend du type d'offre vendue. |
| return_url | `https://lean-elite-form-coach.base44.app/paiement-confirme?session_id={CHECKOUT_SESSION_ID}` | Déjà correct : page de retour réelle, jeton conservé. |
| line_items | `price_data` construit côté serveur depuis le catalogue (aucun `price_...`) | Déjà correct : les prix vivent dans l'application, pas dans le code. |

## Configured Parameters

Ces paramètres viennent du studio de paiement et sont déjà en place.

**Fichiers concernés :**
- [src/lib/stripe.server.js](src/lib/stripe.server.js) — construction de la session Stripe (`buildCheckoutSessionParams`)
- [src/components/payments/EmbeddedCheckout.jsx](src/components/payments/EmbeddedCheckout.jsx) — formulaire affiché dans la page
- [src/lib/loadStripeJs.js](src/lib/loadStripeJs.js) — chargement de Stripe.js

| Paramètre | Valeur |
|-----------|--------|
| ui_mode | form (API `2026-03-25.dahlia`) |
| billing_address_collection | auto |
| phone_number_collection.enabled | false |
| automatic_tax.enabled | false |
| payment_method_collection | always (uniquement en mode abonnement) |
| submit_type | auto |
| integration_identifier | custom_embedded_web_0001 |
| metadata.base44_app_id | identifiant de l'application |
| subscription_data.metadata.base44_app_id | identifiant de l'application (abonnements) |
| customer_email | e-mail du client connecté |

### Réglages volontairement non appliqués

- **saved_payment_method_options.payment_method_save** : Stripe refuse la session sans client
  Stripe (`saved_payment_method_options` requires a customer). Le site ne crée pas de client
  par acheteur. Vérifié : la session échoue si on l'ajoute. Pour l'activer, il faudrait créer
  un client Stripe par acheteur et l'enregistrer côté application.
- **name_collection.individual** : retiré (réglage du studio désormais non configuré). Le nom
  reste demandé par l'adresse de facturation.
- **shipping_address_collection** : retiré (réglage du studio désormais non configuré). Aucune
  adresse de livraison n'est plus demandée, ce qui convient aux offres numériques.

## Setup and next steps

### Mise en service

1. Secrets déjà en place : `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` et
   `STRIPE_WEBHOOK_SECRET` (aucune saisie de votre part). Les clés en place sont des clés
   de production (mode réel).
2. Webhook de production : `https://lean-elite-form-coach.base44.app/api/public-routes/stripe-webhook`
   (`we_1UoqYQB5FwXh17zQahE5KgNU`) — événements : `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `charge.refunded`. Signature vérifiée, requêtes non
   signées refusées (401).
3. Stripe.js est chargé depuis `https://js.stripe.com/dahlia/stripe.js` (jamais empaqueté).
4. Mode réel : tout paiement confirmé est débité. Aucune carte de test ne doit être utilisée
   sur le site publié.

### Structure du parcours

1. Le client choisit une offre et clique sur le bouton de paiement.
2. Le serveur vérifie son identité, relit le prix dans son catalogue, crée la session Stripe
   et enregistre la commande attendue (montant, devise, acheteur) dans `PendingCheckout`.
3. Le formulaire de paiement s'affiche directement dans la page.
4. Après confirmation, le client est renvoyé sur `/paiement-confirme` : le serveur interroge
   Stripe et n'ouvre l'accès que si le paiement est encaissé, au montant et en devise attendus.
5. Le webhook signé fait la même vérification même si l'onglet est fermé.
6. Un remboursement intégral retire l'accès (commande annulée, séance annulée) ; un
   remboursement partiel ne retire rien.
7. À chaque visite de l'espace, les commandes en attente sont revérifiées.

### Étapes restantes

- [ ] **Tester une formule** avec un vrai paiement : vérifier qu'un abonnement Stripe est bien
      créé et que la date de fin de période s'affiche (aucun abonnement n'existe encore).
- [ ] **Livraison d'un abonnement si l'onglet est fermé** : réconcilier les commandes
      `kind: "coaching"` en attente à l'ouverture de l'espace.
- [ ] **Risque de double paiement** : la page programme ne réconcilie pas avant d'afficher
      « Payer ».
- [ ] **Commandes de test héritées** : vérifier dans `PendingCheckout` qu'aucune commande
      de l'ancien bac à sable ne subsiste en base de production.
- [ ] **Taxe automatique** désactivée (adresse de siège fiscal à renseigner chez Stripe avant
      de l'activer).
- [x] Compte Stripe en mode réel, paiements par carte et virements activés.

### Ressources

- Assistance : https://support.stripe.com
- Documentation : https://docs.stripe.com
- Connecteur MCP Stripe : https://docs.stripe.com/mcp
