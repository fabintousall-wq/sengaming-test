# SenGaming — prototype d'expérience communautaire gaming

**Projet personnel en conception : plateforme gaming et eSport pensée pour l'écosystème des joueurs au Sénégal.**

Ce dépôt contient un prototype front-end qui illustre plusieurs parcours d'une expérience communautaire gaming : découverte de joueurs et de communautés, stories, échanges, espaces de discussion et profil.

> **Statut : prototype de démonstration.** Ce dépôt ne représente pas un service de production. Les profils, communautés, messages et interactions visibles sont des données locales de démonstration. Aucune inscription réelle ni synchronisation serveur n'est activée dans cette version.

## Présentation du projet

Le concept vise à faciliter la découverte de joueurs, les échanges entre communautés et la participation à la vie gaming et eSport.

### Parcours présentés dans le prototype

- **Accueil** : entrée dans l'espace communautaire.
- **Découverte** : exploration de profils, jeux et communautés.
- **Stories** : création, prévisualisation et consultation de publications éphémères. Le format de stories de 24 heures appartient au concept produit ; l'expiration et la synchronisation serveur ne sont pas implémentées dans ce prototype local.
- **Communautés et messagerie** : aperçu de salons, messages et discussions.
- **Profil** : aperçu des informations utilisateur et préférences.
- **Préférences** : thème clair ou sombre.

## Contribution au projet

Le cadrage du projet porte sur la réflexion autour du concept, la définition des fonctionnalités, le cahier des charges fonctionnel, les parcours utilisateurs, la conception UX/UI et l'identité visuelle.

Le code de ce dépôt sert de prototype d'interface pour illustrer une partie de ces parcours.

## Technologies du prototype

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

- Les formulaires d'inscription et de connexion sont des écrans de démonstration : aucun compte réel n'est créé.
- Les profils, stories, communautés, messages et actions de suivi sont simulés et gérés localement.
- La messagerie temps réel, la persistance des données et la synchronisation entre utilisateurs nécessitent encore un backend.
- Le système d'expiration automatique des stories doit être relié à une gestion serveur avant toute utilisation réelle.
- Les photos et contenus affichés servent à illustrer l'interface ; ils ne représentent pas des utilisateurs ou communautés réels.

## Avant une mise en production

Prévoir une authentification réelle, un backend, des règles de confidentialité et de modération, une gestion sécurisée des médias et une vérification des droits d'utilisation de toutes les ressources visuelles.
