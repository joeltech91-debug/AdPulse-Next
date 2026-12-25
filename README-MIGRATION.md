# Migration AdPulse vers Next.js — état réel

## Architecture
- Next.js App Router : interface React et Route Handlers HTTP.
- MySQL : accès serveur via `mysql2/promise`, avec `user_Tracker_Link`, `link_Tracker_Link`, `user_subscriptions`, `pending_subscription_payments` et `tracker_events`. La table `user_meta_ad_connect` reste utilisée par l'intégration Meta.
- Sessions : cookie signé HS256, HttpOnly, Secure en production.
- Validation : Zod ; mots de passe bcrypt compatibles avec les hash bcrypt historiques.
- UI : Tailwind CSS 4 + DaisyUI 5.

L'accès SQL direct est volontaire : le schéma historique n'est pas encore introspecté depuis une copie de la base. Prisma a été retiré du runtime pour éviter de générer des modèles fictifs ou de modifier le schéma à l'aveugle.

## Fonctionnalités déjà portées sur cette branche
- Inscription email/mot de passe, connexion, déconnexion et session serveur.
- Connexion Google via bouton côté interface et vérification serveur du jeton Google.
- Tableau de bord responsive : création, liste, modification et suppression de liens.
- Redirection des slugs `/link/[slug]`, comptage clics, mobile/desktop, détection UA bot et visiteur répétitif par empreinte hachée.
- Quotas de liens et de clics, plans Free, Standard, Starter, Advanced et Unlimited (statuts historiques 1 à 5).
- Checkout des quatre offres payantes, vérification auprès du fournisseur avant activation, callback et mise à jour transactionnelle ; Starter est limité à un achat par compte et expire après 30 jours.
- Résumé Analytics, activité live, indicateurs de trafic suspect, conversions et rapport JSON.
- Intégration Meta Ads non activée dans l’interface actuelle ; la route `/api/meta/connect` renvoie HTTP 410.
- Écrans connexion, inscription, dashboard et analytics.

## Routes principales
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/google`
- `GET /api/me`
- `GET|POST|PATCH|DELETE /api/links`
- `GET /api/analytics/summary`, `/live`, `/fraud`, `/report`
- `POST /api/track/conversion/[slug]`
- `GET /link/[slug]`
- `POST /api/payments/[plan]`, `GET /api/payments/verify/[plan]`
- `GET /api/meta/connect` (désactivée, HTTP 410). Les anciennes routes de callback et de lecture des annonces ne constituent pas un parcours utilisateur actif.

## Base de données : migration sans destruction
Le script `database/bootstrap.sql` contient des `CREATE TABLE IF NOT EXISTS` pour les tables de compte, de liens, d'abonnement, d'essai et de tracking. La migration `database/migrations/20261222_create_core_auth_and_links.sql` crée les deux tables cœur `user_Tracker_Link` et `link_Tracker_Link` sur une base neuve. `IF NOT EXISTS` préserve les tables déjà présentes sans modifier leur structure. Ne jamais lancer `prisma migrate reset`, DROP ou TRUNCATE sur la base en production.

Les requêtes utilisent les noms de colonnes historiques observés dans le backend Go. Confirmer les colonnes et types exacts sur une sauvegarde avant la bascule.

## Variables à configurer
- `DATABASE_URL` (ou les variables DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE)
- `AUTH_SECRET` : au moins 32 caractères aléatoires.
- Paiement : `API_URL`, `API_KEY`, `MY_URL`, `FRONT`, `ID_PRODUIT`; les IDs 19 $ et 59 $ gardent les valeurs documentées dans `.env.example`.
- Google : `GOOGLE_CLIENT_ID` et `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- Meta : `META_APP_ID`, `META_APP_SECRET`, `META_REDIRECT_URI`.

Aucun secret ne doit être préfixé par `NEXT_PUBLIC_` ni commité. Utiliser `.env.local` localement et les variables sécurisées de l'hébergeur en production.

## Limites restantes avant mise en production
- La connexion Google est raccordée ; elle doit encore être testée avec les identifiants OAuth de production.
- L'intégration Meta Ads est désactivée et devra être réactivée avec un parcours OAuth complet avant d'être présentée comme disponible.
- Les rapports automatiques par e-mail ne sont pas configurés (aucun fournisseur d'e-mail n'a été fourni).
- Les parcours administrateur et l'ensemble des pages de guides/marketing de l'ancien Vue ne sont pas encore portés.
- Il faut tester les colonnes exactes, les paiements en environnement de test, les tokens Meta et les règles de quotas avec une copie MySQL.
- Les tests build/typecheck/lint doivent passer dans GitHub Actions avant toute PR de validation.

## Déploiement progressif
1. Faire une sauvegarde MySQL et créer une copie de staging.
2. Appliquer le bootstrap seulement si nécessaire.
3. Configurer les secrets et tester l'authentification, les paiements et le tracking.
4. Comparer les statistiques avec le backend Go.
5. Basculer le domaine uniquement après validation complète. Les deux anciens dépôts restent inchangés.
