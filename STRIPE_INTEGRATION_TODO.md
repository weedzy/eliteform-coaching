# Paiement Stripe — état et étapes restantes

Source unique de vérité pour le paiement par carte bancaire du site.

## Valeurs à remplacer

Aucune. Les montants, devises et fréquences viennent du catalogue de l'application,
jamais du navigateur ni de valeurs d'exemple :

| Offre | Source du prix | Montant | Devise | Fréquence |
|-------|----------------|---------|--------|-----------|
| Programmes | base de données (écriture réservée aux admins) | prix du programme | EUR | paiement unique |
| Séances | catalogue serveur, figé à la réservation | 65 € (séance individuelle) | EUR | paiement unique |
| Formules de coaching | `src/lib/coaching-formulas.js` | 150 / 200 / 250 / 300 € | EUR | mensuel |

Aucun `price_...` à recopier : le paiement est créé par le module de paiement Base44,
qui transmet le montant au fournisseur.

## Paramètres configurés

- **Affichage** : page de paiement hébergée par Stripe (redirection), ouverte dans un nouvel onglet lorsque le site est affiché dans un cadre (aperçu), sinon dans la page courante.
- **Devise** : `eur` forcée côté serveur.
- **Retour** : `/paiement-confirme?session_id=…`, puis vérification serveur du statut réellement payé avant toute ouverture d'accès.
- **Achat de test** : ignoré pour les bénéfices réels une fois le mode live activé (à surveiller, voir plus bas).

## Mise en service

1. Variables présentes : `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` (aucune saisie de votre part).
2. Le compte Stripe est en **mode test** : aucun argent ne circule.
3. Carte de test : `4242 4242 4242 4242`, date d'expiration future, CVC quelconque.
4. Pour encaisser réellement : Dashboard → Integrations → carte Stripe → passer en mode live et finaliser la vérification Stripe.

## Comment fonctionne le parcours

1. Le client clique sur un bouton d'achat (programme, séance, formule).
2. Le serveur vérifie l'identité du client, relit le prix dans son propre catalogue et enregistre la commande (`PendingCheckout`).
3. Le client règle sur la page Stripe.
4. Au retour, le serveur interroge Stripe : l'accès n'est créé que si le paiement est réellement encaissé.
5. À chaque visite de l'espace membre, les commandes en attente sont revérifiées (`getMyPurchases`, `getMyBookings`) : un paiement effectué après fermeture de l'onglet est régularisé.

## Étapes restantes

- [ ] **Livraison si l'onglet est fermé** : aucune réconciliation n'existe pour les abonnements de coaching (un abonnement payé avec onglet fermé reste sans fiche). Correctif minimal : réconcilier `kind: "coaching"` à l'ouverture de l'espace.
- [ ] **Risque de double paiement** : la page programme ne réconcilie pas avant d'afficher « Payer ». Correctif minimal : réconcilier avant de répondre dans `hasPurchasedProgram`.
- [ ] **Montant payé non comparé** à la commande attendue avant d'accorder l'accès (défense en profondeur).
- [ ] **Remboursements** : aucun traitement — un remboursement ne retire pas l'accès.
- [ ] **Abonnement mensuel jamais testé** : vérifier qu'un paiement de formule crée bien un abonnement Stripe renouvelé (aucun abonnement n'existe encore côté Stripe).
- [ ] **Achats de test et accès réels** partagent la même base : purger les commandes de test avant le passage en live.

## Ressources

- Assistance : https://support.stripe.com
- Documentation : https://docs.stripe.com
