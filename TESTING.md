# Validation d’Astéria 4.0.0

## Résultat du 18 décembre 2026

Les huit programmes hors navigateur ont réussi. La dernière série locale a validé **28 parcours sur 28** en 11 min 7 s, sans nouvelle tentative à l’intérieur de la série. Elle a vérifié la reprise de la vallée avec les trois bâtiments et les stocks en 2,46 s sur Chrome et 3,54 s sur WebKit. Le passage depuis la 3.1 a conservé la quête de Borin, les neuf bûches et les dix-neuf planches. Atlas est resté visible à 22 px dans les deux moteurs.

Le [code testé](https://github.com/tnnmy4vbp6-creator/asteria/commit/91ed5dd) et les [durées de chaque scénario](docs/validation-v4.json) permettent de retrouver les contrôles. L’empreinte porte sur les fichiers de la distribution locale et les scripts de test. Les incidents relevés lors des passages précédents sont détaillés plus bas.

## Vérification du site public

La [distribution 4.0.0 sur GitHub Pages](https://github.com/tnnmy4vbp6-creator/asteria/commit/91cb3d8477a04e2df811c5fc8633b0a79f444b2a) a été contrôlée depuis [le lien HTTPS du jeu](https://tnnmy4vbp6-creator.github.io/asteria/jouer.html?v=4.0.0). Les 197 réponses, dont le service worker et ses 195 ressources, correspondent octet par octet à la compilation locale. La publication conserve désormais les fins de ligne des licences d’origine, y compris si Git est configuré pour convertir celles des fichiers texte sur Windows.

- Sur les deux moteurs, le parcours tactile de Borin a déclenché l’indice et retrouvé l’erreur, la réussite assistée et l’étoile après le passage hors ligne.
- En ligne, Chrome a vérifié les 45 rencontres du monde, les 25 repères dans une ancienne partie encombrée et la veillée. Chrome et WebKit ont tous deux validé le pont, la protection des œufs, le dragon, le vol, les coffres et la reprise hors connexion dans les îles.
- Sur WebKit, le test d’Atlas par HTTPS a retrouvé son prénom dans le cadre à 22 px, l’inventaire et la quête avant et après le passage hors ligne.
- En format tablette simulée de 1024 × 768 sur PC, les deux moteurs ont chargé la partie et repris hors connexion sans erreur de page. Sur ce parcours court en ligne, Chrome a donné 60 images par seconde et WebKit 19. Les premiers appuis ont eu lieu après 3,21 s et 3,58 s respectivement.

## Mesures sur la compilation du 18 décembre 2026

Le test de démarrage utilise une tablette tactile simulée de 1024 × 768 sous Windows. Il ouvre le village, rejoint Zoé, lance le moulin, fabrique des planches puis chronomètre 90 intervalles entre deux images.

| Moteur | Délai jusqu’au premier appui | Images par seconde | 95e centile du temps entre deux images | Reprise hors connexion |
|---|---:|---:|---:|---|
| Chrome | 5,41 s | 42 | 17,8 ms | Réussie |
| WebKit | 3,56 s | 16 | 80 ms | Réussie |

Sur cette machine, le rendu WebKit est nettement moins fluide. Les quatre passages locaux ont donné entre 14 et 16 images par seconde sur WebKit et entre 42 et 60 sur Chrome. Les valeurs du tableau correspondent au dernier passage local. Ces mesures brèves ne représentent ni la vitesse de téléchargement du site ni les performances sur un iPhone.

## Reproduire les essais

La publication part du dépôt source avec Node.js 22 ou 24, Git, Chrome et WebKit de Playwright. Exécuter ces commandes à la racine du dépôt.

```sh
npm ci
npx playwright-core install webkit
npm run test:release
```

Le contrôle commence par huit programmes de tests hors navigateur. La compilation génère `dist`. Le script `quality.cjs` lance un serveur sur une adresse locale avec un port libre. Il exécute deux parcours Chrome spécifiques au clavier et à la plateforme puis treize scénarios dans chacun des deux moteurs. Les profils Playwright sont isolés des parties personnelles.

Pour vérifier une migration réelle, le script réutilise la version historique de `.qa/v31-reference`. Si elle manque, il extrait les fichiers du [commit de publication 3.1.0](https://github.com/tnnmy4vbp6-creator/asteria/commit/3ea80d330f82497a4aab37c463bb6b2c1b7afc4d). Ce premier passage peut nécessiter un accès à GitHub. Le serveur du test change d’édition en conservant la même origine et le même navigateur. Le joueur doit retrouver Atlas, la quête, le bois et les planches, puis recharger hors connexion.

À la fin d’une exécution réussie, `.qa/quality-4.0.0.json` contient les durées et l’empreinte SHA-256 du site et de ses scripts de test. La commande `npm run publish:pages` relance les contrôles hors navigateur, recompile et refuse de publier si l’empreinte diffère.

## Deux contrôles complémentaires

Pour le parcours familial, lancer `npm start` après compilation. Dans un second terminal, exécuter chaque commande séparément. Chaque exécution ouvre un profil temporaire tactile de 390 × 695, avec un facteur de densité de 2 et une interface en français. Les captures restent dans `.qa`.

```sh
node tools/family-journey.cjs chrome
node tools/family-journey.cjs webkit
```

Le test utilise les boutons visibles. Il rejoint Borin, place exprès la troisième pierre du mauvais côté, attend l’indice, corrige le motif et ouvre l’espace parent. Il coupe ensuite le réseau, recharge et recherche les mêmes valeurs et l’étoile. Une adresse peut être donnée après le nom du moteur pour vérifier le site publié.

Après le déploiement, exécuter `node tools/verify-pages.cjs` depuis la même compilation. Le script compare le SHA-256 de chaque réponse HTTP avec le fichier local correspondant pour le lien direct, le service worker et les 195 ressources de sa liste hors connexion.

## Scénarios

| Domaine | Contrôles |
|---|---|
| Progression | Réponses correctes et incorrectes sur les 225 variantes, autres solutions valides, indices, erreurs, révision, retour au journal et rechargement sur « Bravo ». |
| Créatures et village | Appuis des 20 modèles animés, 25 repères et dialogues, 14 rencontres fantastiques avant le dragon, six animaux, cheval, loup, monnaie et mouvement des habitants. |
| Sauvegarde ancienne | Monde sans aucun des quatre sites de chantier ni le hameau, mur déjà posé, liste des habitants sans doublon et contrôle des blocs après les visites. |
| Veillée | Préparation et limite de quatre planches, annulation, défaite, trois vagues, obstacle, lampe, intervention du golem et du joueur, récompense unique. |
| Dragon | Pont, forge, itinéraire, tirs, murs devant les œufs, anglais et partage, vol, reprise et collecte des trois coffres avec une tour sous le trajet. |
| Téléphone et tablette | Appuis répétés, caméra et déplacement simultanés, sens de marche du renard, collisions, prénoms, messages, quatre tailles d’accueil et rotations. |
| Aventure existante | Moulin, export et import, parties créatives, ferme, grotte, forge, phare, bateau, trois bâtiments fonctionnels, six projets, hameau, temple et 36 étapes des commandes. |

Certains scénarios placent le personnage près d’une cible et avancent le temps de simulation pour répéter un cas précis. Les scénarios clavier et tactiles utilisent les commandes du jeu. Le test du moulin arrête la marche dès la première image où le personnage atteint la destination. Le test des décors vérifie 36 modèles chargés dans la scène principale, dont les quatre nouveaux accessoires.

## Essai de durée

Le parcours de développement a tourné 30 minutes sur Chrome, fenêtre tactile simulée de 390 × 720, avec 60 contrôles de sauvegarde et de contexte graphique. Il alterne les villages, l’atlas, les animaux et des dialogues. Les 59 intervalles mesurés donnent une médiane de 59,5 images par seconde, avec un minimum de 48,5. Le tas JavaScript mesuré varie de 25 à 70 Mio. Le rechargement final a retrouvé l’amitié de Yara.

Cette mesure porte sur une compilation intermédiaire du village et du bestiaire. La veillée et le vol sont couverts par des scénarios séparés. Les chiffres caractérisent le PC de test et ses tâches simultanées. Ils ne prédisent ni les performances du téléphone ni celles d’une session de jeu libre.

Pour rejouer ce parcours, lancer `npm start` après compilation puis dans un second terminal exécuter `node test-endurance.cjs http://127.0.0.1:8767/ 30`.

## Vérifications complémentaires sur PC

- Le parcours familial a réussi deux fois dans WebKit et une fois dans Chrome en série sur la version locale. Après une erreur, un indice et la correction, le tableau du golem donne zéro réussite autonome, une réussite avec aide, une erreur et le palier 1/5. Ces quatre valeurs et l’étoile persistent après le rechargement hors connexion. [Voir les captures du parcours](docs/LEGENDES.md#pour-les-parents).
- Un essai familial lancé en parallèle d’un second jeu 3D n’a pas affiché l’accueil WebKit dans les 45 secondes. La cause exacte est indéterminée. Les essais suivants ont été exécutés un à un.
- Une exécution de la vallée sous WebKit a dépassé 15 secondes en attendant la fin du chargement. Une reprise isolée du même scénario a retrouvé les trois bâtiments, neuf pièces et douze provisions en 3,43 secondes. Le scénario de validation attend désormais l’initialisation de la page et la disponibilité de l’accueil, contrôle l’absence d’erreur WebGL et compare les ressources avant et après rechargement. Le contrôle final des erreurs de page et des fichiers indisponibles reste actif.
- Lors d’un autre passage WebKit, un rechargement du pont au milieu de sa construction a dépassé 30 secondes. Le scénario a réussi isolément puis dans la série complète avec le même script et le même délai. Trois rangées sont conservées au retour et le pont se termine sans double récompense.
- Les quatre accessoires ajoutés figurent dans les 60 fichiers du catalogue Kenney local. Les fichiers ont été contrôlés par taille et par empreinte lorsqu’elle est renseignée.

## Limites et priorités

- **P0** – Vérifier sur un iPhone et une tablette physiques la fluidité du vol, le confort des deux pouces, les voix disponibles et les réactions du navigateur aux gestes répétés.
- **P1** – Observer un enfant de sept ans avec un adulte pendant une courte partie. Regarder s’il trouve Borin, comprend le miroir et utilise un mur contre les flèches sans indication. Demander ensuite comment il a choisi ses cases.
- **P2** – La sauvegarde reste locale au navigateur et au profil. L’export puis l’import sont nécessaires entre appareils. Une veillée interrompue garde le plan et recommence à la première vague.
- **P3** – La campagne relie deux villages, les terres sauvages, la baie et les îles. Les sept royaumes envisagés dans la feuille de route ne sont pas tous jouables. Le bilan parent renseigne sur les essais dans le jeu. Une évaluation pédagogique en conditions réelles reste à faire.

---

# Historique des validations

## Version 3.1.0 · La lumière de la baie

Le 17 décembre 2026, les six suites de règles de `npm test` passent. La suite `test-wilds.cjs` ajoute 16 contrôles couvrant notamment les 19 plans, les entrées de grottes, les coordonnées négatives, les limites de régions, les arbres, les circuits et la persistance. Elle compare aussi les empreintes des 29 textures à leur manifeste.

### Essais locaux

- `test-wilds-browser.cjs` joue la mission d’Ilda sous Chrome et WebKit. Il teste les matériaux obtenus, une liaison incomplète puis fonctionnelle, la panne et sa réparation, la récompense unique, les trois chargements et leurs indices, l’établi, le potager, la nuit, les déplacements lointains et le vol. Formats de 1024 × 768, 390 × 720 et 844 × 390. Deux extraits de captures vérifient que le paysage reste visible après rotation, en complément des pixels lus dans WebGL.
- Certaines étapes utilisent des positions de caméra et du temps de croissance imposés. Les tests de la houe fournissent deux pierres. Les essais Chrome comprennent les événements tactiles de maintien, le glisser-déposer suivi de la carte, la lecture audio et la reprise hors ligne.
- `test-atlas-upgrade.cjs` simule le remplacement des fichiers de la distribution 3.0.0 (f2d072f) par la nouvelle distribution sur la même origine. Sur les deux moteurs, le scénario retrouve Atlas à 22 px, la quête de Borin, les 9 bûches et les 19 planches, puis redémarre hors ligne.
- Sur Chrome, les tests du village, du moulin, de la vallée et de la plateforme valident notamment l’export, l’import, la séparation des modes, la voix enregistrée en cache et deux contacts simultanés. Les tests mobiles contrôlent les noms, l’interaction visée, le renard face à un mur, les fleurs, les doubles appuis et les veilleurs.

### Vérification publique du 17 décembre 2026

La distribution [3ea80d3](https://github.com/tnnmy4vbp6-creator/asteria/commit/3ea80d330f82497a4aab37c463bb6b2c1b7afc4d) a été déployée avec succès par GitHub Pages. Sur le [lien de jeu 3.1.0](https://tnnmy4vbp6-creator.github.io/asteria/jouer.html?v=3.1.0), le parcours de la baie passe sous Chrome et WebKit, y compris les trois traversées, le potager, la sauvegarde lointaine et le mode créatif. Le contrôle distinct de reprise avec Atlas fonctionne hors ligne sur les deux moteurs. La partie d’Ilda a aussi été rechargée hors ligne sous Chrome.

Pour 184 réponses HTTPS vérifiées, 181 sont identiques octet par octet à la distribution locale. Les trois notices Kenney des icônes, personnages et accessoires de survie ont le même texte après normalisation des fins de ligne Windows. La distribution prévoit 182 ressources en cache, soit 9 579 784 octets avant compression.

Les parcours locaux complémentaires passent sous Chrome pour les réparations du hameau, les six constructions, les 36 étapes des livraisons, le temple, le portail et le dragon. Les scénarios des régressions mobiles et des veilleurs passent aussi sous WebKit.

### Refaire les essais

Lancer `npm run build` puis `npm start`. Dans un autre terminal, exécuter `node test-wilds-browser.cjs chrome http://localhost:8767/` puis la même commande avec `webkit`. Le dossier local `.qa` reçoit les captures. Les consignes pour installer les navigateurs figurent dans le [guide du projet](README.md).

Les essais utilisent des navigateurs de bureau avec écrans et gestes tactiles simulés. Les essais sur un iPhone et un iPad physiques, les sessions longues, la compréhension par un enfant et le confort sonore sous iOS restent à évaluer. Les captures WebKit après rotation vérifient la solution qui conserve une surface de rendu stable. Sa résolution reste fixe pendant la session sur ce moteur. Le modèle de contrôle GitHub Actions dans `docs/workflows/quality.yml` reste fourni à titre de configuration. Les tests de cette livraison sont exécutés localement.

## Vérification de la 3.0.0

Vérifications locales du 10 novembre 2026 :

Le scénario de plateforme a également passé sur l'URL publique de la 3.0.0 :
lecture des voix, contacts simultanés, doubles appuis, coût unique, chargement
des modèles et reprise hors ligne avec conservation des modifications.
Le parcours complet a ensuite passé sur l'URL publique finale sous Chrome et
WebKit, avec contrôle du terrain original sur ses 192 000 cellules, des trois
bâtiments, des cinq missions, de la veillée et des ressources chargées sans erreur.

- `npm test` : suites existantes et 9 nouvelles suites de règles (dimensions et quatre côtés de porte, contre-exemples, cargaisons, routes, canaux, production, navigation, nuit, adaptation et imports).
- `test-living-browser.cjs` : parcours complet par commandes tactiles sous Chrome et WebKit ; trois bâtiments, récompenses uniques, toit cassé et réparation, cinq missions, veillée, sauvegarde et retour entre mondes. Captures à 390 × 720, 844 × 390 et 1024 × 768.
- `test-living-platform.cjs` : Chrome, voix réellement en lecture, remplacement/arrêt, deux contacts simultanés (manche et caméra), remise à zéro à la pause, doubles appuis, absence de sélection/zoom, coût unique, reprise hors ligne avec modèles et narration en cache.
- Régressions Chrome : photos de bugs mobiles (noms, renard, murs, fleurs), doubles appuis et veilleurs, les trois réparations du hameau, portail et dragon.

Les tests WebKit tournent avec le son coupé : ils ne valident pas le rendu sonore Safari sur un iPhone physique. Le test de son est exécuté sous Chrome, son activé. Aucun essai sur téléphone ou tablette physique n'est revendiqué. Le workflow de qualité est fourni dans `docs/workflows/quality.yml` ; il n'est pas activé sur GitHub, les identifiants disponibles n'ayant pas le droit `workflow`.

# Vérification de la 2.7.0

`npm test` : 33 vérifications de moteur/campagne/moulin et la suite des solides passent. `test-restoration.cjs chrome` joue les trois réparations par contacts tactiles, avec essais incorrects, stock épuisé, retrait et recomposition de moitiés, orientations de toit, correspondances de solides, récompense unique et sauvegarde/reprise hors connexion. Il charge les 30 modèles Kenney (56 placements dans le profil neuf), contrôle les collisions des gros accessoires et l’absence de réponse HTTP en erreur. Les emplacements tactiles et panneaux ne se recouvrent pas à 390 × 720, 844 × 390 et 1280 × 720. Les deux scénarios de migration vérifient le site alternatif puis le refus de remplacement lorsque les deux sites sont occupés.

Le même parcours WebKit passe avec le son désactivé dans le profil de test. Le backend multimédia du WebKit Windows utilisé par le banc peut bloquer après plusieurs sons ; cela empêche de déclarer son parcours audio validé. Chrome est testé avec le son activé. Les nouveaux bruitages sont distribués en WAV PCM, avec leurs sources et transformations dans le manifeste. Ni iPad/iPhone physique ni panel d’enfants testé pour cette livraison.

Les régressions Chrome `test-mobile-regressions.cjs`, `test-touch-night.cjs`, `test-temple.cjs`, `test-ember.cjs`, `test-voyages.cjs` passent : direction et murs du renard, prénoms, ciblage des personnages, interface, double appui, veilleurs, temple, portail, dragon et 36 étapes pédagogiques. `test-builder.cjs chrome` conserve une fixture explicite de l’ancien parcours pour vérifier anciennes constructions, collisions, pose et annulation ; l’entrée publique est testée par la nouvelle suite.

Captures de référence : `.qa/restoration-chrome-bridge.png`, `-roof.png`, `-signal.png` et équivalents WebKit. Leur inspection vérifie la continuité du toit, la position des pièces et la lisibilité. Les essais du chariot et de l’eau sont des animations de résultat, pas une simulation générale de véhicules ou de fluides. Aucun objectif de fréquence d’image sur matériel mobile n’est revendiqué sans mesure sur appareil.

# Vérification de la 2.6.0

Les 33 tests de logique existants et la suite de solides passent. La suite supplémentaire vérifie 224 identifiants matériau/forme/orientation, géométries finies, normale du toit, rayons traversant le vide d’un demi-bloc, collisions, quantités des six projets et anciennes sauvegardes.

Le scénario test-builder.cjs utilise Chrome et WebKit en émulation tactile à 390 × 720 puis 844 × 390. Il contrôle l’accueil sans recouvrement, refuse une dimension invalide et un sol trop petit, annule avec remboursement, construit les six modèles via la palette et le bouton ＋, refuse une réponse fausse et vérifie une récompense unique. Il recharge les constructions, teste la hauteur réelle d’un demi-bloc avec le déplacement du joueur, la réunion de deux moitiés et son annulation, les rotations, les variantes dans la sauvegarde du second monde et la migration préservant un bloc ancien. Chrome reprend aussi une forme hors connexion. Les captures ont été inspectées : palette, parc construit, toit de l’atelier et verger.

Le port WebKit de Windows a parfois bloqué dans la commande de défilement automatique de Playwright. Le scénario fait donc défiler le vrai bouton dans le DOM puis envoie un toucher natif à son centre visible. Il n’appelle pas directement le gestionnaire de clic. Les manipulations de géométrie/collision et la mise en place de la sauvegarde ancienne sont explicites dans le scénario.

Régressions Chrome passées : temple, 36 étapes des commandes, îles/dragon, double appui nocturne, prénoms/renard/collisions/messages/fleur. Aucun essai sur tablette physique n’a été effectué dans cette session. Le contrôle de la version publique utilise le même scénario de construction.

# Vérification de la 2.2.0

`node test-touch-night.cjs webkit URL` et `node test-touch-night.cjs chrome URL` démarrent une partie en portrait à 390 × 695. Six appuis successifs sur l’inventaire doivent laisser le zoom à 100 % et la sélection vide. Chrome exerce aussi l’appui prolongé. Après un passage par le menu, deux appuis sur Construire doivent poser deux blocs. Le scénario vérifie la poursuite du veilleur, la coupure de sa ligne de vue, sa réaction à une torche posée, sa hauteur sur le sol et son absence en journée, en créatif et en mode paisible. Les navigateurs utilisent une émulation tactile sur ordinateur.

# Vérification de la 2.1.2

Le scénario `test-atlas-upgrade.cjs` démarre un serveur avec la distribution publiée 2.1.0 (commit 5be2f2b de gh-pages), attend que son service worker contrôle la page, puis enregistre une partie devant Atlas au crépuscule avec la quête de Borin et des quantités connues de bois et de planches. Il remplace la distribution sur la même origine, suit le nouveau lien dans le même onglet et contrôle le prénom, sa taille effective, le cadrage et la progression conservée. Il recharge enfin la page hors connexion. Exécuter avec `node test-atlas-upgrade.cjs webkit CHEMIN_DISTRIBUTION_2.1.0` ou remplacer webkit par chrome. Passer l’URL en deuxième argument pour le contrôle de la version publique. [Capture du test en portrait](docs/Atlas-portrait.png).

# Vérification de la 2.1.1

En plus des 33 tests de logique, `node test-mobile-regressions.cjs URL chrome` et `node test-mobile-regressions.cjs URL webkit` rejouent les situations signalées. Les tests placent le joueur et les acteurs dans un profil jetable, puis utilisent le moteur et le modèle GLB de la distribution. Ils vérifient le sens tête–queue pendant 260 pas, l’absence de contact du modèle avec un mur, le ciblage de Borin avec un mouton derrière le joueur, les rectangles de l’interface à 390 × 695, 695 × 320 et 1024 × 768, ainsi que le retrait d’une fleur au minage et après rechargement. Les essais utilisent des navigateurs de bureau en émulation tactile. Le parcours existant du moulin est également rejoué.

# Vérification de la 2.1.0

**Adresse testée** : https://tnnmy4vbp6-creator.github.io/asteria/. GitHub Pages a publié la branche gh-pages. Tests réalisés sur le poste Windows le 5 novembre 2026. Les contextes tactiles de bureau ne sont pas des appareils physiques.

## Résultats reproductibles

| Vérification | Résultat |
|---|---|
| Installation et build | `npm ci`, `npm test` et `npm run build` réussissent. 45 ressources dans le jeu mis en cache, 1 774 415 octets hors en-têtes HTTP et worker, dont 831 218 octets de médias dans assets/ |
| 13 tests de moteur | coûts atomiques, chaînes de recettes, éditions du terrain, collisions, saut, nage, six gardiens accessibles, galerie et coffres, épreuves et sauvegarde |
| 12 tests de campagne | culture et récolte, coffre, minage et pose, lit, indices, 15 épreuves et portail, récompense unique, reprise de quête, carnet et imports corrompus |
| 7 tests du moulin et de la progression | débit incorrect, réparation et coût, réglage réussi et irrigation, migration V2, calculs de cinq paliers, révision après erreur, déchargement des maillages |
| Navigateur PC depuis HTTPS | rejoindre Zoé, fabriquer les planches et marcher réellement jusqu’à la roue et la vanne. Essayer un mauvais débit, régler 4 + 1, recevoir l’irrigation. Exporter, passer en créatif, reprendre l’aventure et importer dans un deuxième profil |
| Chrome tactile émulé | démarrage, toucher pour parler à Zoé, joystick avec événements tactiles natifs du navigateur, fabrication, renards chargés, reprise de progression après rechargement hors ligne, espace parent. Aucune erreur de page ou de console dans ce scénario |
| WebKit tactile émulé | mêmes étapes de dialogue, interface tactile, fabrication, cache et reprise hors ligne. Le scénario de glissement multipoint par CDP est spécifique à Chromium. Aucune erreur de page ou de console dans ce scénario |

## Mesures

Vue de jeu à 1024 × 768 CSS, après conversation avec Zoé et fabrication, 90 intervalles entre images. Chaque moteur a été mesuré séparément avec le scénario `test-browser.cjs`. Les vues diffèrent légèrement car le scénario Chrome inclut un déplacement. Le délai de lancement inclut navigation, chargement et interaction avec le bouton. Les chiffres varient avec le poste et le réseau.

| Mesure depuis l’URL de la version publiée | Chrome | WebKit pour Windows |
|---|---:|---:|
| Navigation → entrée en jeu | 2,25 s | 1,66 s |
| Cadence moyenne | 60 i/s | 20 i/s |
| 95e centile du temps entre images | 17,2 ms | 56 ms |
| Appels de rendu dans l’image relevée | 80 | 90 |
| Triangles dans l’image relevée | 16 768 | 19 126 |
| Maillages de terrain résidents | 9 | 9 |
| Tas JS indicatif | 22,8 Mo | non exposé |

Les essais WebKit montrent une limite de cadence malgré le regroupement des pièces rigides. La mémoire GPU et la consommation totale de l’appareil restent à mesurer. L’application utilise un premier réglage automatique basé sur le type de pointeur et ajuste la résolution sur les configurations tactiles lentes.

## À tester en famille

1. **Nouvelle partie, sans explication.** Ouvrir le lien en paysage et laisser l’enfant choisir son chemin pendant cinq minutes. Noter s’il trouve Zoé, la rotation de caméra et le bouton d’interaction. Observer avant d’intervenir.
2. **Moulin.** Noter si l’enfant comprend les deux pales, choisit une recette, se repère à l’est et au nord et modifie la vanne après un essai raté. Lui demander de montrer ce qui a changé dans le jardin.
3. **Exploration libre, dix minutes.** Observer le premier objectif qu’il choisit seul, les moments d’hésitation, ses constructions et ses découvertes. Demander « Qu’as-tu envie d’essayer ensuite ? ».
4. **Reprise le lendemain.** Lui proposer une livraison ou une nouvelle observation ; noter s’il réutilise une stratégie sans aide. Éviter de déduire une compétence scolaire d’une seule bonne réponse.
5. **Sur les deux plateformes.** Relever modèle, OS et navigateur, orientation, lisibilité au soleil, marche et rotation simultanées, température après vingt minutes et cadence dans la mine et le village. Ajouter l’icône à l’accueil, rouvrir en mode avion, puis exporter et importer entre appareils.

Restent aussi à vérifier sur la durée : mises à jour avec plusieurs onglets, manque d’espace disque, croissance de très grandes sauvegardes et imports à la limite de taille. Le sac utilise des piles sans capacité maximale de cases en jeu. Les scénarios de sac plein, météo et boss seront à écrire lors de l’introduction de ces systèmes.
# Vérification de la 2.3.0

Le scénario `node test-temple.cjs chrome URL` (ou `webkit`) joue le chapitre sur écran tactile émulé en paysage. Il rejoint le temple depuis les quêtes, place le joueur à portée des mécanismes, utilise le bouton main, recharge une partie avant la résolution, vérifie la collision de la porte puis la traverse avec le moteur de déplacement. Il essaie une observation incorrecte, aligne la Lune et ouvre la carte depuis la récompense. Un second chargement contrôle la découverte, la porte et l’attribution unique de l’expérience. La validation avec un enfant sur tablette physique reste ouverte.
# Vérification de la 2.4.0

`node test-voyages.cjs chrome URL` ou `node test-voyages.cjs webkit URL` démarre une partie tactile en portrait depuis **Jouer et apprendre**. Le scénario touche la main, essaie une réponse anglaise incorrecte, lit son indice, réussit puis recharge avant de poursuivre. Il exerce ensuite les commandes de voyage, visée et formulaires pour les 35 étapes suivantes. Il contrôle les six fanions, le carnet, la validité de la sauvegarde, la révision sans double récompense et le calcul d’une vraie recette avant débit du sac.
