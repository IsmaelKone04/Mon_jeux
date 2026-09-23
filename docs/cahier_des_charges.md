# 📑 Cahier des charges V6 — « 3-en-1 Party Game »

## 1. Objectifs et périmètre

- **Concept** : une seule application mobile regroupant 3 jeux de soirée distincts — *Tu Préfères*, *Le Tribunal des Dilemmes*, *Action ou Vérité* — avec une identité visuelle commune.
- **Plateformes** : cross-platform iOS et Android via **React Native + Expo** (Expo Router recommandé pour la navigation).
- **Cible visuelle** : dark mode premium, cartes en dégradé vif (rouge/orange ↔ bleu), typographie ronde et bold, transitions fluides — cohérent avec les captures de référence fournies (fond noir, cartes "Tu préfères" à séparation diagonale rouge/bleu avec pastille "OU" au centre, tuiles de catégories en dégradés colorés avec icône + libellé).
- **Correction v3 → v4** : le découpage "200 questions par palier par catégorie (800 par catégorie)" annoncé en v3 était irréaliste comme point de départ. Il devient un **objectif cible à long terme**, atteint progressivement (voir §7 Roadmap contenu).
- **v4 → v5** : conformément aux captures de référence, la sélection manuelle du niveau reste possible en plus de la progression automatique (voir §3). Le contenu passe de 315 à **6 000 dilemmes Tu Préfères (1 500 par catégorie)**, complétés par méthode combinatoire à partir de banques de phrases (voir §7.1).
- **v5 → v6** : les modes **Action ou Vérité** et **Le Tribunal des Dilemmes** sont portés à la même échelle par la même méthode : **1 500 questions par catégorie pour chacun des deux modes** (6 000 Actions+Vérités combinées, 6 000 dilemmes Tribunal), soit **18 000 contenus au total** dans `questions.json` toutes modes confondus. L'objectif 5 000+/catégorie sur *Tu Préfères* et une passe de relecture qualité restent pour la prochaine session dédiée (voir §7.2).

## 2. Spécifications détaillées des 3 modes de jeu

### 🅰️ Mode 1 : Tu Préfères
- Dilemmes textuels (courts, longs, complexes) opposant un choix A et un choix B.
- Écran carte : les deux choix s'affichent en deux blocs de couleur (rouge/orange en haut, bleu en bas ou côte à côte selon l'orientation), séparés par une pastille **« OU »**.
- L'utilisateur touche un des deux blocs → animation de sélection (le bloc choisi se met en avant, l'autre s'estompe) + **pourcentage de vote communautaire** (réel si connecté au backend, sinon simulé de façon cohérente côté client tant que le vrai compteur n'existe pas — jamais un chiffre présenté comme réel s'il est inventé).
- Bouton **partage** (icône déjà présente sur les maquettes) : génère une image de la carte du dilemme à partager en story.

### 🏛️ Mode 2 : Le Tribunal des Dilemmes
- Configuration : saisie des prénoms des joueurs (minimum 4).
- Distribution automatique des rôles à chaque tour : 1 Accusé, 1 Avocat option A, 1 Avocat option B, le reste = Juges.
- Un dilemme s'affiche (puisé dans le sous-ensemble `tribunal` de la banque de questions, réservé aux dilemmes suffisamment "débattables").
- Timer séquentiel : 30 s de plaidoirie pour l'Avocat A, puis 30 s pour l'Avocat B, avec alerte sonore + vibration à 10 s restantes et à la fin.
- L'Accusé valide son choix à l'écran ; les Juges votent dans la vraie vie pour désigner le meilleur avocat (point de victoire).
- **Score de manche** affiché en fin de tour (nombre de victoires par joueur), rotation automatique des rôles au tour suivant pour que chacun passe par tous les rôles.

### 🎭 Mode 3 : Action ou Vérité
- Sélection aléatoire du joueur actif (roue animée ou tirage simple).
- Écran de choix entre bouton **Action** et bouton **Vérité**.
- Affichage du défi/de la question correspondante, tirée de `actionOuVerite[catégorie][palierN]`.
- Bouton "Passer" limité (ex. 1 passe gratuite par joueur et par partie, configurable) pour éviter que le mode ne soit vidé de son intérêt.

## 3. Système de difficulté & catégories

### Catégories (thème de la soirée)
Couple / Amis / Famille / Global (pioche aléatoire dans les 3 autres).

### Progression automatique de la difficulté (mode par défaut)
- La partie démarre toujours au **Palier 1** (Fun/Soft).
- Compteur de tours global à la partie.
- Tous les **10 tours**, passage automatique au palier supérieur (Palier 1 → 2 → 3 → 4/Mort Subite).
- Écran de transition (visuel + son) à chaque changement de palier, ex. *"Attention, le jeu passe au niveau HARDCORE !"*.
- **Palier 4 = Mort Subite** : au-delà du palier 4 normal, un pool dédié (`mortSubite`) peut être déclenché en fin de partie — réflexion limitée à 3 secondes, interdiction de justifier son choix, élimination en cas d'hésitation (règle spécifique au mode Tribunal, optionnelle en Tu Préfères).

### Sélection manuelle du niveau (correction v5 — présente sur les captures)
- Comme sur les captures de référence, l'écran d'accueil/menu doit toujours proposer un **choix explicite du palier** (tuiles ou liste "Palier 1" à "Palier 4"), en plus du mode auto.
- Deux modes de partie au lancement : **"Mode Soirée" (auto, palier 1 → 4 progressif)** — comportement par défaut décrit ci-dessus — et **"Mode Libre" (manuel)** où le joueur choisit directement le palier de départ, voire verrouille un palier fixe pour toute la partie sans progression automatique.
- Le palier choisi manuellement reste modifiable à tout moment depuis le menu en cours de partie (pas seulement au lancement), pour permettre de "remonter" ou "redescendre" l'intensité à la volée si le groupe le souhaite.

## 4. Gestion des données

- Fichier `questions.json` structuré ainsi (livré avec ce cahier des charges) :
  - `tuPreferes[categorie][palierN]` → liste de dilemmes `{id, texte, choixA, choixB, source}` — **1 500 par catégorie**.
  - `tribunal[categorie][palierN]` → dilemmes dédiés au mode Tribunal, habillés en scénario "L'Accusé doit trancher devant le Tribunal : tu préfères A ou B ?" — **1 500 par catégorie**. Générés depuis les mêmes banques de phrases que `tuPreferes` mais avec un habillage textuel différent (jamais de doublon exact), une repasse qualité pourra ensuite diversifier davantage les deux modes.
  - `actionOuVerite[categorie][palierN]` → `{actions: [...], verites: [...]}` — **1 500 par catégorie au total (actions + vérités confondues)**.
  - `mortSubite[]` → pool plat, hors paliers, pour la manche finale.
  - `_meta` → compteurs et description de la structure, à garder synchronisés à chaque enrichissement du fichier.
- Certains dilemmes complexes (scénarios narratifs, ex. Tribunal/Trolley) n'ont pas de split `choixA`/`choixB` propre (`null`) : l'écran doit alors afficher `texte` en entier avec un simple bouton "J'ai choisi" plutôt que deux cartes, ou reformuler à la main les cas prioritaires.
- **Bouton Suggestion** : ouvre l'application mail native (Expo `MailComposer`, avec repli sur `Linking` si `MailComposer` indisponible) pré-remplie avec l'adresse du développeur, pour recevoir des idées de questions.

## 5. Fonctionnalités ajoutées en v4 (au-delà de la v3)

1. **Historique local de partie** (AsyncStorage) : dernier palier atteint, dilemmes déjà vus pour éviter les répétitions immédiates dans une même soirée (file tournante par catégorie/palier).
2. **Mode "sans réseau" garanti** : toute la banque de questions est embarquée localement (`questions.json`) — aucune dépendance à une connexion internet pour jouer, condition nécessaire pour une appli de soirée.
3. **Réglages de partie** : nombre de tours avant changement de palier (10 par défaut, ajustable), activer/désactiver le palier Mort Subite, activer/désactiver le son.
4. **Accessibilité minimale** : taille de police des dilemmes adaptée à `AccessibilityInfo`/réglages système, contraste suffisant sur les dégradés de cartes (vérifié au moins sur les libellés blancs).
5. **Écran de fin de soirée** récapitulatif (nombre de tours joués, palier atteint, éventuellement le score du Tribunal).

## 6. Ce qui n'a pas été inventé (à valider par le porteur du projet)

- Le **pourcentage de vote communautaire** visible sur les captures suppose un backend de comptage (API + base de données) qui n'existe pas encore : tant qu'il n'est pas branché, ne jamais afficher un chiffre comme s'il provenait d'utilisateurs réels.
- **Décision du porteur de projet (2026-09-23) : aucun mode payant, jamais.** L'offre
  "Premium / Tout débloquer" visible sur les captures (paywall) ne sera pas implémentée.
  Si des cartes thématiques supplémentaires (Nourriture/Argent/Survie/École/Célébrités/
  Dégoutant, etc.) sont un jour ajoutées, elles seront gratuites et débloquées pour tous
  — aucune logique de paywall/achat ne doit être introduite dans l'app.
- Les icônes/thèmes de catégories visibles sur les captures (Nourriture, Argent, Célébrités, Dégoutant, Survie, École, etc.) semblent être un système de sous-thèmes plus fin que les 4 catégories Couple/Amis/Famille/Global du brief — à clarifier avant de les intégrer au modèle de données.

## 7. Roadmap contenu (vers l'objectif 5 000+ par catégorie)

### 7.1 Méthode utilisée pour atteindre 1 500/catégorie (lot v5)

Écrire 6 000 dilemmes un par un n'était pas réaliste en une passe. La méthode retenue,
courante pour ce genre de jeu, a été la **génération combinatoire à partir de banques de
phrases curées** :
- Pour chaque case (catégorie × palier), une banque d'environ 30 phrases auto-suffisantes
  a été rédigée à la main (ex. palier 1 Couple : "avoir un partenaire qui te prépare le
  petit-déjeuner au lit chaque dimanche", etc.), calibrée sur l'intensité et le thème
  attendus.
- Le moteur associe ensuite ces phrases deux à deux (`Tu préfères {A} ou {B} ?`) pour
  produire jusqu'à ~435 dilemmes uniques par case (C(30,2)) sans jamais répéter exactement
  le même texte.
- Les entrées générées ainsi portent `"source": "genere-combinatoire-v5"` dans
  `questions.json`, pour les distinguer des dilemmes d'origine ou rédigés un par un — utile
  pour une future passe de relecture/tri qualité.
- **Limite assumée** : certaines combinaisons peuvent sembler un peu génériques ou moins
  percutantes qu'un dilemme écrit à la main pour un contexte précis. C'est le compromis
  volume/qualité de ce lot ; une repasse éditoriale ciblée reste possible sur les cases les
  plus jouées.
- Le fichier `questions.json` pèse désormais **~7,6 Mo** (après l'ajout d'Action ou Vérité
  et du Tribunal au même volume) : ce n'est plus raisonnable comme asset unique embarqué
  tel quel dans le bundle Expo. **Un découpage devient nécessaire avant la mise en
  production** — un fichier par mode (`tuPreferes.json`, `tribunal.json`,
  `actionOuVerite.json`) ou par catégorie, chargé à la demande (`expo-asset` /
  `require` dynamique ou fetch depuis les assets), plutôt qu'un seul import de 7,6 Mo au
  démarrage.
- Pour Action ou Vérité et le Tribunal, la même mécanique de combinaison par paires a été
  utilisée : deux phrases autonomes rédigées à la main par case sont assemblées (ex. deux
  actions reliées par "Ensuite,", deux vérités reliées par "Et aussi :", deux dilemmes
  habillés en scénario de procès pour le Tribunal). Le Tribunal réutilise volontairement
  les **mêmes banques de phrases** que *Tu Préfères* — habillées différemment pour ne
  jamais produire de texte strictement identique — plutôt que d'en écrire un jeu
  entièrement séparé : un choix de rendement assumé, à corriger dans une repasse qualité
  si le porteur du projet préfère un contenu Tribunal totalement distinct.

### 7.2 Suite prévue (prochaine session Claude Code dédiée)

| Lot | Contenu | Statut |
|---|---|---|
| Lot 1 | Restructuration des ~200 dilemmes fournis + ~100 nouveaux (315 au total) | ✅ livré |
| Lot 2 (v5) | Génération combinatoire pour atteindre **1 500 dilemmes Tu Préfères par catégorie (6 000 au total)** | ✅ livré |
| Lot 3 (v6, ce livrable) | Génération combinatoire pour **Action ou Vérité (1 500/catégorie) et Tribunal (1 500/catégorie)** — 12 000 contenus supplémentaires | ✅ livré |
| Lot 4 | Découper `questions.json` par mode/catégorie et brancher le chargement à la demande côté app (fichier devenu trop lourd pour un import unique) | ✅ livré (2026-09-23) |
| Lot 5 | Monter *Tu Préfères* à 5 000+ par catégorie (nouvelles banques de phrases, sources supplémentaires, dédoublonnage sémantique pas seulement textuel) | ✅ livré (2026-09-23) : 1300/case, 5200/catégorie, 20 800 au total — voir §7.3 |
| Lot 6 | Diversifier le Tribunal avec des banques de phrases qui lui sont propres plutôt que la réutilisation habillée de *Tu Préfères* | ✅ livré (2026-09-23) — voir §7.4 |
| Lot 7 | Passe de relecture qualité sur un échantillon des contenus générés, retrait/réécriture des moins percutants | ✅ livré (2026-09-23) — voir §7.5 |

### 7.3 Méthode Lot 5 (v7) — extension de *Tu Préfères* à 1 300/case

Pour les 16 cases (4 catégories × 4 paliers), les 375 dilemmes déjà livrés (Lot 2/v5)
ont été complétés jusqu'à 1 300 par case (5 200/catégorie, 20 800 au total) :

- Pour les cases dont le banc de phrases existant supportait déjà largement le volume visé
  (paires C(n,2) disponibles ≥ besoin) — `couple` palier 1/4, `amis`/`famille` palier 4,
  et toutes les cases `global` — de nouvelles combinaisons ont simplement été piochées
  dans le banc déjà validé, sans texte inédit.
- Pour les 8 cases plus courtes (`couple` palier 2/3, `amis` palier 1/2/3, `famille`
  palier 1/2/3), un nouveau banc d'environ 36 phrases autonomes a été rédigé dans le
  même registre que l'existant (Absurde/Philosophique/Trash selon le palier), puis fusionné
  au banc d'origine avant combinaison.
- Toute paire déjà utilisée dans les 375 premiers dilemmes est exclue pour garantir zéro
  doublon exact ; les nouvelles entrées portent `"source": "genere-combinatoire-v7"`.
- Même limite assumée qu'en v5/v6 : certaines combinaisons peuvent sembler génériques —
  la relecture qualité (Lot 7) reste le bon moment pour trier/retravailler les cases les
  plus jouées.

### 7.4 Méthode Lot 6 (v8) — banques dédiées pour le Tribunal

Constat de départ : le Tribunal (Lot 3/v6) réutilisait à 100 % les mêmes phrases que
*Tu Préfères*, seule l'habillage textuel (« L'Accusé doit trancher devant le Tribunal... »)
différait — vérifié par script (recouvrement exact des pools de phrases par case).

Pour les 16 cases (4 catégories × 4 paliers), les 375 dilemmes Tribunal existants ont été
**intégralement remplacés** par du contenu généré à partir de banques 100 % nouvelles :

- Une banque d'environ 30 phrases autonomes a été rédigée pour chaque case, dans un
  registre propre au Tribunal (aveu/défense — « avouer que... », « défendre un proche
  accusé de... ») plutôt que le registre « préférence » de *Tu Préfères*, calibrée sur la
  même intensité par palier (léger en palier 1, jusqu'à dilemmes moraux extrêmes en
  palier 4).
- Les 4 habillages déjà en place (« L'Accusé doit trancher devant le Tribunal... », etc.)
  sont conservés et tournent sur les nouvelles paires.
- Combinaison par paires (C(30,2)=435 combinaisons possibles par case, largement au-dessus
  des 375 nécessaires) ; les nouvelles entrées portent `"source": "genere-combinatoire-v8"`.
- Vérifié par script : zéro recouvrement de phrase avec les banques *Tu Préfères* des mêmes
  fichiers, zéro `id`/`texte` dupliqué sur les 6 000 entrées Tribunal.
- Même limite assumée qu'aux lots précédents : la relecture qualité (Lot 7) reste le bon
  moment pour retravailler les cases les plus jouées.

### 7.5 Méthode Lot 7 — relecture qualité sur échantillon

Relecture par échantillonnage aléatoire (plusieurs dizaines d'entrées par case, sur
*Tu Préfères*, *Tribunal* et *Action ou Vérité*, toutes catégories/paliers), complétée par
une détection automatisée des deux défauts structurels les plus fréquents plutôt qu'une
relecture ligne à ligne des ~27 000 entrées générées (non réaliste en une session) :

- **Choix imbriqués cassés** : 41 phrases du pool *Tu Préfères*/*Tribunal* commençaient par
  « choisir entre X et Y » — déjà un dilemme complet à elles seules. Injectées dans le
  gabarit « Tu préfères {A} ou {B} ? », elles produisaient un choix à trois branches
  grammaticalement cassé (ex. *"tu préfères choisir entre X et Y ou Z ?"*). Repérées par
  script sur les 26 800 entrées *Tu Préfères* + *Tribunal* (1 666 entrées touchées, 6,2 %),
  les 41 phrases sources ont été réécrites en formulation à issue unique, même thème/
  intensité, puis répercutées partout où elles apparaissaient (aucune perte de contenu,
  aucun doublon introduit — vérifié par script).
- **Combinaisons illisibles (trop longues)** : dans `global`/palier2, 19 combinaisons
  assemblaient deux phrases de pouvoir très élaborées (>130 caractères chacune, avec
  contrepartie détaillée entre parenthèses), produisant des textes de 350 à 420 caractères
  — pas lisible d'un coup d'œil en soirée. Ces 19 entrées ont été ré-appariées (interdiction
  d'associer deux phrases longues entre elles, sans jamais en supprimer) ; longueur de texte
  maximale résiduelle ramenée à 339 caractères, sur une entrée *Tribunal* dont la longueur
  inclut l'habillage narratif attendu du mode.
- **Limite assumée** : cette passe cible les deux défauts systémiques les plus visibles sur
  l'échantillon plutôt qu'une réécriture éditoriale exhaustive ; une relecture plus fine
  (ton, punch, répétitions de structure entre cases voisines) reste possible au fil de
  l'usage réel du jeu.

## 8. Architecture des données — interface TypeScript

```ts
type Categorie = "couple" | "amis" | "famille" | "global";
type Palier = 1 | 2 | 3 | 4;

interface DilemmeTuPreferes {
  id: string;
  texte: string;
  choixA: string | null;
  choixB: string | null;
  source?: string;
  tags?: string[];
}

interface DefiActionVerite {
  id: string;
  texte: string;
}

interface QuestionsData {
  _meta: {
    description: string;
    structure: string;
    categories: Categorie[];
    paliers: Palier[];
    totalTuPreferes: number;
    totalTribunal: number;
    totalActions: number;
    totalVerites: number;
    totalMortSubite: number;
  };
  tuPreferes: Record<Categorie, Record<`palier${Palier}`, DilemmeTuPreferes[]>>;
  tribunal: Record<Categorie, Record<`palier${Palier}`, DilemmeTuPreferes[]>>;
  actionOuVerite: Record<Categorie, Record<`palier${Palier}`, {
    actions: DefiActionVerite[];
    verites: DefiActionVerite[];
  }>>;
  mortSubite: DilemmeTuPreferes[];
}
```

## 9. Méthode de travail (session Claude Code dédiée)

- Communication en français, travail par étapes validées (diff montré avant d'enchaîner), rien n'est committé/poussé sans demande explicite.
- **Aucune donnée inventée** présentée comme réelle (statistiques de vote, contenu utilisateur) — tout contenu de jeu ajouté (questions, textes) est assumé comme création éditoriale, pas une donnée factuelle.
- Compte GitHub : **IsmaelKone04**. Dépôt : **Mon_jeux**. Jamais de mention de Claude/IA dans les auteurs de commit.
- Environnement de dev : devcontainer Docker (Node/Expo), rebuild à chaque changement de dépendances.

## 10. Fonctionnalités applicatives ajoutées (2026-09-23, au-delà du contenu)

Après la livraison complète du contenu (§7), la session a enchaîné sur les
fonctionnalités du §2/§5 qui n'étaient pas encore implémentées côté app :

- **Réglages persistés** (`src/hooks/useReglages.ts`, AsyncStorage) : tours avant
  changement de palier (5 à 20, 10 par défaut), durée de plaidoirie Tribunal (10 à 60 s,
  30 s par défaut, **réglable par le joueur** sur demande explicite du porteur de projet),
  activer/désactiver la manche Mort Subite, activer/désactiver le son. Écran dédié
  `src/app/parametres.tsx`, accessible depuis l'accueil.
- **Historique local anti-répétition** (`src/hooks/useHistoriqueSoiree.ts`) : file
  tournante en mémoire par case (catégorie × palier × mode) qui évite de retirer un
  dilemme déjà vu dans la même soirée tant que le pool de la case n'est pas épuisé (puis
  se réinitialise). Le dernier palier atteint par catégorie est persisté en AsyncStorage
  et proposé comme point de reprise au lancement suivant d'un mode sur cette catégorie.
- **Manche Mort Subite jouable** : bouton dédié disponible au palier 4 (Tu Préfères et
  Tribunal) quand le réglage est actif, pioche dans le pool `mortSubite` existant.
- **Score de manche Tribunal** : boutons "Avocat A / B convainc" pour saisir le vote des
  juges (fait dans la vraie vie, comme prévu par le §2), cumul par joueur affiché en jeu
  et repris sur l'écran de fin de soirée.
- **Écran de fin de soirée** (`src/app/fin-de-soiree.tsx`) : récapitule le nombre de tours
  joués, le palier atteint et, pour le Tribunal, le classement des avocats. Accessible via
  un bouton "Terminer la soirée" sur les 3 modes de jeu.
- **Timer Tribunal enrichi** : durée configurable (au lieu de 30 s fixes), alerte sonore
  réelle en plus de la vibration déjà présente (`expo-audio`, deux bips courts générés en
  WAV — `assets/sons/bip-attention.wav` à 10 s restantes, `assets/sons/bip-fin.wav` à la
  fin — respecte le réglage son on/off).
- **Bouton partage** (Tu Préfères) : capture la carte du dilemme (`react-native-view-shot`)
  et ouvre le partage natif (`expo-sharing`) pour publier en story.
- **Accessibilité minimale** : vérifiée plutôt que codée — aucun `allowFontScaling={false}`
  ni plafond de `maxFontSizeMultiplier` dans l'app, donc la taille de texte suit déjà les
  réglages système du téléphone ; contrastes texte/fond déjà conformes (texte clair sur
  fond sombre, texte sombre sur boutons accent clairs).
- **Aucun mode payant** : décision explicite du porteur de projet (voir §6), aucune
  logique de paywall n'a été ajoutée.

## 11. Audit sécurité, questions personnelles et tests (2026-09-23)

Suite à une demande d'audit critique du porteur de projet, revue de sécurité et
correctifs de robustesse, plus deux nouvelles fonctionnalités :

- **Constat sécurité général** : l'app est 100 % locale — aucun backend, aucun appel
  réseau, aucun compte utilisateur. Le seul flux sortant (bouton "Proposer une question")
  ouvre le client mail natif du joueur, rien n'est envoyé par l'app elle-même. Surface
  d'attaque très réduite.
- **Correctifs de robustesse** : les `JSON.parse` sur les réglages stockés
  (`useReglages.ts`) et sur les paramètres de route (`fin-de-soiree.tsx`,
  `jeu/tribunal.tsx`) sont désormais protégés par un `try/catch`. Ces paramètres sont
  atteignables via le schéma de deep link `monjeux://` déclaré dans `app.json` : un lien
  malformé (externe ou stockage corrompu) ne fait donc plus planter l'app, il retombe sur
  des valeurs par défaut.
- **Prénoms Tribunal limités** : `maxLength` de 20 caractères sur la saisie des joueurs
  (`jeu/tribunal-setup.tsx`), pour éviter qu'un prénom démesuré ne casse l'affichage du
  score.
- **Questions personnelles en local** (`src/hooks/useQuestionsPersonnelles.ts`,
  `src/app/mes-questions.tsx`) : chaque joueur peut ajouter ses propres dilemmes/défis/
  plaidoiries pour sa catégorie, stockés uniquement sur son appareil (AsyncStorage,
  jamais transmis), mélangés au pool officiel de la case correspondante (catégorie ×
  palier × mode) au moment de la pioche. Choix délibéré de ne pas construire de
  fonctionnalité communautaire/partagée : cela demanderait un backend et une modération
  de contenu, contraire au principe d'app 100 % hors-ligne.
- **Tests unitaires** (Jest + `@testing-library/react-native`, `npm test`) : couvrent la
  progression de palier (`useProgressionPalier`), la pioche anti-répétition
  (`piocherSansRepetition`), les réglages persistés y compris la résilience à un contenu
  AsyncStorage corrompu (`useReglages`), et les questions personnelles
  (`useQuestionsPersonnelles`) — 20 tests.
- **Historique anti-répétition persisté** : identifié comme amélioration future (le pool
  "déjà vus" est actuellement en mémoire, perdu si l'app est tuée par l'OS) — décision du
  porteur de projet de le durcir plus tard, pas dans ce lot.
