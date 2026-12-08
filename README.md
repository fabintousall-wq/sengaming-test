# SenGaming — prototype d'expérience communautaire gaming

SenGaming est un prototype d'application web qui explore une expérience communautaire pensée pour les joueurs : découvrir des contenus et des joueurs, échanger, accéder à des espaces communautaires et consulter son profil.

> **Statut : prototype front-end en cours.** Le dépôt est privé et n'est pas encore présenté comme un service de production. L'authentification est une démonstration locale : aucun compte réel n'est créé et les interactions de démonstration ne sont pas synchronisées avec un serveur.

## Parcours et espaces explorés

- **Accueil** : point d'entrée vers l'expérience communautaire.
- **Découverte** : exploration de contenus et de profils.
- **Espace gaming** : accès aux contenus et activités liés au jeu.
- **Communauté et messagerie** : interfaces de discussion et d'échange.
- **Stories** : création, prévisualisation et consultation de publications éphémères dans le prototype.
- **Profil** : aperçu des informations utilisateur et des préférences d'affichage.
- **Préférences** : thème clair ou sombre.

## Technologies

- React 19
- TypeScript
- Vite
- Tailwind CSS 4

## Démarrer en local

Prérequis : Node.js et npm.

```bash
npm install
npm run dev
```

Créer une version de production :

```bash
npm run build
npm run preview
```

## Limites actuelles

- Les formulaires de connexion et d'inscription sont des écrans de démonstration ; aucun service d'authentification n'est connecté dans cette version.
- Les publications et interactions de démonstration sont gérées localement sur l'appareil.
- Les échanges ne constituent pas encore une messagerie temps réel connectée à un backend.
- Les contenus et profils préchargés servent à illustrer l'expérience.

Avant toute ouverture publique ou mise en production, il faudra vérifier les droits sur les médias utilisés, définir les règles de confidentialité et connecter les services backend nécessaires.
