# Paiement Stripe — formulaire intégré au site

Source unique de vérité du paiement par carte bancaire.

## Valeurs à remplacer

Aucune valeur d'exemple : les montants, devises et fréquences viennent du catalogue de
l'application, jamais du navigateur.

| Offre | Source du prix | Devise | Fréquence |
|-------|----------------|--------|-----------|
| Programmes | base de données (écriture réservée aux admins) | EUR | paiement unique |
| Séances | catalogue serveur, figé à la réservation | EUR | paiement unique |
| Formules de coaching | `src/lib/coaching-formulas.js` | EUR | mensuel |

Les lignes de commande utilisent `price_data` construit côté serveur : aucun `price_...`
n'est à recopier, et un changement de prix dans l'application suit automatiquement.

## Paramètres configurés

**Fichiers concernés :**
- [src/lib/stripe.server.js](src/lib/stripe.server.js) — construction de la session Stripe
- [src/components/payments/EmbeddedCheckout.jsx](src/components/payments/EmbeddedCheckout.jsx) — formulaire affiché dans la page

| Paramètre | Valeur |
|-----------|--------|
| ui_mode | form (API `2026-03-25.dahlia`) |
| mode | `payment` (programmes, séances) ou `subscription` (formules) |
| billing_address_collection | auto |
| phone_number_collection | désactivé |
| submit_type | auto |
| name_collection.individual | activé |
| integration_identifier | custom_embedded_web_0001 |
| shipping_address_collection | 51 pays européens |
| payment_method_collection | always (uniquement en mode abonnement) |
| metadata.base44_app_id | identifiant de l'application |
| subscription_data.metadata.base44_app_id | identifiant de l'application (abonnements) |

### Deux réglages du studio volontairement absents

- **automatic_tax** : Stripe refuse la session tant que le compte n'a pas d'adresse de
  siège fiscale. Pour l'activer : Stripe → Paramètres → Taxe, renseigner l'adresse, puis
  remettre `automatic_tax[enabled]=true` dans `buildCheckoutSessionParams`.
- **saved_payment_method_options** : Stripe exige un client Stripe créé à la volée, que
  le site ne crée pas. Absent, donc aucune carte n'est mémorisée.

## Mise en service

1. Secrets déjà en place : `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` et
   `STRIPE_WEBHOOK_SECRET` (enregistré automatiquement à la création du webhook).
2. Webhook actif : `https://lean-elite-form-coach.base44.app/api/public-routes/stripe-webhook`
   (`we_1UocQhPXkjneSdw1nQRuHXXq`) — événements : `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `customer.subscription.updated`,
   `customer.subscription.deleted`. Signature vérifiée, requêtes non signées refusées (401).
3. Stripe.js est chargé depuis `https://js.stripe.com/dahlia/stripe.js` (jamais empaqueté).
4. Mode test : carte `4242 4242 4242 4242`, date future, CVC quelconque — aucun argent ne circule.

## Comment fonctionne le parcours

1. Le client choisit une offre et clique sur le bouton de paiement.
2. Le serveur vérifie son identité, relit le prix dans son catalogue, crée la session Stripe
   et enregistre la commande attendue (montant, devise, acheteur) dans `PendingCheckout`.
3. Le formulaire de paiement s'affiche directement dans la page.
4. Après confirmation, le client est renvoyé sur `/paiement-confirme` : le serveur interroge
   Stripe et n'ouvre l'accès que si le paiement est encaissé, au montant et en devise attendus.
5. Le webhook signé fait la même vérification même si l'onglet est fermé : la livraison ne
   dépend plus de la page de retour.
6. À chaque visite de l'espace, les commandes en attente sont revérifiées.

## Étapes restantes

- [ ] **Tester une formule** en mode test : vérifier qu'un abonnement Stripe est bien créé et
      que la date de fin de période s'affiche (aucun abonnement n'existe encore).
- [ ] **Remboursements** : non traités — un remboursement ne retire pas l'accès.
- [ ] **Achats de test et accès réels** partagent la même base : purger les commandes de test
      avant le passage en live.
- [ ] **Adresse de livraison** : demandée au client alors que l'offre est numérique. À retirer
      si elle n'est pas nécessaire.
- [ ] Passer le compte Stripe en live depuis Dashboard → Integrations pour encaisser réellement.

## Ressources

- Assistance : https://support.stripe.com
- Documentation : https://docs.stripe.com
