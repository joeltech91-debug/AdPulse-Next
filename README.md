# AdPulse Next

Application full-stack AdPulse basée sur Next.js, Tailwind CSS et DaisyUI.

## Objectifs
- Remplacer progressivement le frontend Vue/Vite et l'API Go par Next.js App Router.
- Conserver la base MySQL existante et ses données.
- Préserver les liens courts, clics, conversions, analytics, abonnements, paiements et l’authentification Google. L’intégration Meta Ads reste désactivée dans l’interface actuelle.
- Garder les dépôts historiques intacts pendant la migration.

## Architecture réellement utilisée sur cette branche
- Next.js App Router (TypeScript) pour l'interface et les Route Handlers.
- Tailwind CSS 4 + DaisyUI 5.
- MySQL via `mysql2/promise`, avec SQL paramétré et tables historiques.
- Sessions serveur signées HS256, cookies HttpOnly.
- Zod pour valider les entrées et bcryptjs pour vérifier les hash bcrypt historiques.

Le client Prisma n'est pas utilisé sur cette branche : l'accès SQL direct évite de supposer un schéma Prisma tant qu'une copie de la base n'a pas été introspectée.

## Abonnements connus

| Offre | Status historique | Liens | Clics | Analytics |
|---|---:|---:|---:|---|
| Free | 1 | 2 | 500 | Non |
| Standard – 9 $ | 2 | 10 | 10 000 | Non |
| Advanced – 19 $ | 3 | 50 | 300 000 | Oui |
| Starter – 3 $ (achat unique, 30 jours) | 5 | 7 | 70 000 | Oui |
| Unlimited – 59 $ | 4 | Illimité | Illimité | Oui |

Les abonnements payants durent 30 jours selon le comportement actuel. Starter coûte 3 $, se paie une seule fois par compte et n'est pas renouvelable ; ses droits expirent après 30 jours. À expiration, le compte revient à l'offre gratuite. Les anciens abonnements payants encore valides conservent leur accès legacy jusqu'à leur expiration.

L'URL `/essai-7-jours` attribue aux nouveaux comptes inscrits depuis ce parcours un essai Advanced de 7 jours (valeur catalogue 19 $, sans paiement initial). À expiration, le compte revient à Free et doit souscrire à un forfait payant pour continuer. La table additive `subscription_trial_claims` limite l'essai à une utilisation par adresse e-mail.

## Variables d'environnement
Le fichier `.env.example` est un modèle sans secrets. Utiliser `.env.local` localement et les variables privées de l'hébergeur en production.

| Variable | Usage |
|---|---|
| `DATABASE_URL` ou `DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_DATABASE` | Connexion MySQL serveur. |
| `AUTH_SECRET` | Secret de signature des sessions, 32 caractères aléatoires minimum. |
| `API_URL`, `API_KEY` | Fournisseur de paiement. Vérifier le format exact de `API_URL` avec le fournisseur avant production ; ne pas supposer que le chemin `/checkout` doit être ajouté. |
| `ID_PRODUIT` | Identifiant du produit Standard à 9 $. |
| `ID_PRODUIT_19`, `ID_PRODUIT_59` | Identifiants des produits Advanced (19 $) et Unlimited (59 $) ; valeurs de secours intégrées si absentes. |
| `FRONT`, `MY_URL` | URL publique de l'application et URL de callback. |
| `GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Vérification serveur et bouton Google. |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_REDIRECT_URI` | Connexion des utilisateurs avec Facebook ; le secret reste côté serveur. |
| `META_APP_ID`, `META_APP_SECRET`, `META_REDIRECT_URI` | Ancienne intégration Meta Ads, actuellement désactivée dans l’interface. |

Ne jamais committer de mot de passe, clé API, jeton OAuth, `.env` ou `.env.local`. Les identifiants Meta historiques doivent être confirmés dans la console Meta avant déploiement.

## Fonctionnalités déjà portées dans la branche
- Inscription et connexion e-mail, Google, sessions sécurisées.
- Dashboard et gestion de liens courts.
- Redirection et tracking clics, mobile/desktop, bots et visiteurs répétitifs.
- Quotas et plans, checkout et confirmation serveur avant activation.
- Analytics : résumé, activité live, fraude, conversions, géographie, acquisition et export CSV.
- Intégration Meta Ads non activée actuellement : la route de connexion renvoie explicitement un statut 410.

## Garde-fous de migration
Aucune migration destructive n'est autorisée. Ne pas exécuter `DROP`, `TRUNCATE`, `prisma migrate reset` ni recréer les tables historiques.

Le script `database/bootstrap.sql` crée les tables de comptes (`user_Tracker_Link`), de liens (`link_Tracker_Link`), d'abonnements, d'essai et d'événements avec `CREATE TABLE IF NOT EXISTS`. Il est prévu pour une base neuve ou staging ; sur une base déjà utilisée, `IF NOT EXISTS` préserve les tables existantes sans modifier leur structure. La migration `database/migrations/20261222_create_core_auth_and_links.sql` crée uniquement les deux tables cœur manquantes sur une base neuve.

## État et limites
- Le workflow GitHub Actions n'a pas encore obtenu de runner ; typecheck, lint et build restent à confirmer.
- Tester les colonnes MySQL, les paiements avec le fournisseur et les OAuth Google/Meta sur staging.
- Les rapports automatiques par e-mail, les pages administrateur et les guides marketing ne sont pas encore migrés.
- Ne basculer le domaine qu'après sauvegarde et tests de non-régression.
