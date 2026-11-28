# Administration — suivi du parcours des visiteurs

## Accès
- URL : `/adminauth`
- Configurer `ADPULSE_ADMIN_PASSWORD` dans les variables d’environnement de l’hébergeur avec le mot de passe administrateur choisi.
- Configurer `ADPULSE_ADMIN_SECRET` avec une clé aléatoire d’au moins 32 caractères (par exemple, générée avec `openssl rand -base64 48`).
- Ne jamais placer ces valeurs dans le dépôt Git, dans le code client ou dans un fichier versionné.
- Redéployer l’application après avoir ajouté les variables.

## Données nécessaires
Le suivi utilise la base MySQL déjà configurée par AdPulse (`DATABASE_URL` ou variables `DB_*`). La table `visitor_events` est créée automatiquement au premier événement.

Les événements collectés sont les pages consultées, les clics sur les liens/boutons, l’horodatage, un identifiant de session, l’adresse IP observée par le serveur, le user-agent, le référent et les données de localisation approximative fournies par l’hébergeur lorsqu’elles existent.

## Limites
Une adresse IP peut être partagée (NAT, réseau d’entreprise, VPN, opérateur mobile) et changer. Elle ne permet pas d’identifier avec certitude une personne. Les données de ville/région dépendent des en-têtes fournis par l’hébergeur. Les événements enregistrés avant le déploiement ne peuvent pas être reconstitués.

## Confidentialité
Informer les visiteurs de cette collecte dans la politique de confidentialité et recueillir le consentement requis avant le dépôt ou l’utilisation de traceurs lorsque la réglementation applicable l’exige. Définir une durée de conservation limitée et purger régulièrement les événements anciens. Restreindre l’accès à l’administration et à la base de données.
