# Mon Jeu

Application mobile de jeu de soirée « 3-en-1 » (iOS/Android, Expo + React Native +
TypeScript) : **Tu Préfères**, **Le Tribunal des Dilemmes**, **Action ou Vérité**.
4 catégories de contenu : Couple, Amis, Famille, Global.

## Démarrer

### Avec le devcontainer (recommandé)

Ouvrir le dossier dans VS Code et choisir « Rouvrir dans le conteneur »
(`.devcontainer/`), ou :

```bash
docker compose -f .devcontainer/docker-compose.yml up -d
docker compose -f .devcontainer/docker-compose.yml exec app npm install
docker compose -f .devcontainer/docker-compose.yml exec app npx expo start
```

### En local

```bash
npm install
npx expo start
```

Scanner le QR code avec l'app Expo Go, ou lancer `npx expo start --android` /
`--ios` / `--web`.

## Structure

```
src/
  app/            # Écrans, routing Expo Router
    jeu/          # Écrans de chaque mode de jeu
    categorie/    # Choix du mode par catégorie
  components/     # Composants réutilisables (sélecteur de palier, bouton mail…)
  data/           # questions.json + accès typé aux données
  hooks/          # useProgressionPalier (progression auto + sélection manuelle)
  theme/          # Couleurs, paliers, catégories
  types/          # Interfaces TypeScript du modèle de questions
docs/
  cahier_des_charges.md
```

## Système de palier

- Progression **automatique** par défaut : le palier augmente tous les 10 tours
  (Palier 1 → 4).
- Sélection **manuelle** toujours disponible en jeu (voir `SelecteurPalier`) ;
  possibilité de revenir à la progression automatique à tout moment.

## Données

Voir `docs/cahier_des_charges.md` pour le détail du modèle de données, la
méthode de génération du contenu (banques de phrases combinatoires,
`source: "genere-combinatoire-v5/v6/v7/v8"`) et la feuille de route restante
(revue qualité éditoriale).

Contenu actuel : *Tu Préfères* à 1 300 dilemmes par case (5 200/catégorie,
20 800 au total), *Tribunal* à 1 500/catégorie avec ses propres banques de
phrases (dédiées, plus aucune réutilisation de *Tu Préfères*), *Action ou
Vérité* à 1 500/catégorie, données découpées par catégorie sous
`src/data/categories/` et chargées à la demande (voir `src/data/questions.ts`).
