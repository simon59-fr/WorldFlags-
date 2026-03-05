# WoldFlag

Un mini-site (statique) pour apprendre les pays et faire un quiz de drapeaux.

## Fonctionnalités
- **Accès** : page d'entrée avec bouton « Entrer » (pas de mot de passe).
- **3 langues** : Français (FR), Allemand (DE), Anglais (EN).
- **Mode Apprendre** : tous les pays (ISO 3166-1 alpha-2), sans timer, ordre aléatoire.
- **Mode Quiz** : 100 pays aléatoires en 15 minutes, timer fonctionnel.
- **1 seule chance** par question : si faux, la bonne réponse s'affiche.

## Drapeaux
Les images de drapeaux sont chargées via **FlagCDN** (PNG). Une connexion internet est donc nécessaire pour afficher les drapeaux.

## Déploiement (GitHub Pages)
1. Crée un repo GitHub nommé **WoldFlag**
2. Upload tous les fichiers de ce dossier (ou push via Git)
3. Va dans **Settings → Pages**
4. Source: **Deploy from a branch**
5. Branche: **main** et dossier **/** (root)
6. Ton site sera en ligne après 1-2 minutes.

---
Données ISO (codes pays) générées à partir de la liste ISO 3166-1 fournie par `pycountry`.
