# Médias et licences d’Astéria

## Le réveil des légendes · 4.0.0

La meule de forge, les deux fioles et le sac de couchage proviennent du [Survival Kit de Kenney](https://kenney.nl/assets/survival-kit) sous CC0. Les quatre GLB utilisent la palette déjà livrée dans le jeu. Le [manifeste](assets/kenney-manifest.json) conserve leurs noms, tailles et empreintes SHA-256. Les accessoires posés à l’intérieur disparaissent si leur support est enlevé.

Les vingt modèles articulés de la ménagerie et le dragon Auralis sont construits dans le code du projet. Les portraits de l’atlas réutilisent ces modèles. Les sons des nouvelles rencontres sont synthétisés en jeu. Les lectures des nouvelles consignes dépendent des voix disponibles sur l’appareil.

## La lumière de la baie · 3.1.0

Les [29 fichiers de Minetest Game](assets/baie-manifest.json) ajoutent des textures de bois, de blocs, de minerais, d’outils et d’ateliers. Le manifeste associe chaque PNG à son auteur, son fichier source, sa licence et son empreinte SHA-256. [Attributions du dépôt à la révision utilisée](https://github.com/luanti-org/minetest_game/blob/9e895af6e9feb98332fa1a778001442f5669bc20/mods/default/README.md) et [licence CC BY-SA 3.0](licenses/Minetest-media.txt). Les dessins des circuits et la géométrie du phare, de la main, des outils en vue subjective et du bateau sont produits par le code du jeu.

Les messages d’Ilda, du four et du bateau portent à quatorze le nombre de [phrases locales](assets/voices/manifest.json). Les trois ajouts utilisent la voix de synthèse française SIWIS. [Sources des voix](licenses/Voices.md). Les captures de la baie dans le guide proviennent de la version WebKit du test tactile.

Toutes les ressources de jeu sont distribuées avec le site. Les liens ci-dessous servent aux crédits. Les noms des PNG et OGG de Minetest ont perdu le préfixe default_. Les images sont assemblées à l’exécution, parfois superposées dans un atlas. Les contributions dérivées de ces textures partagent la licence CC BY-SA 3.0. Les sons restent dans leur encodage original.

| Asset local | Source | Auteur / attribution | URL | Licence | Utilisation |
|---|---|---|---|---|---|
| stone, leaves, tree, tree_top | Minetest Game | Cisoun | [Sources et crédits par fichier](https://github.com/luanti-org/minetest_game/tree/9e895af6e9feb98332fa1a778001442f5669bc20/mods/default) | CC BY-SA 3.0 | pierre et arbres |
| dirt | même distribution | random-geek et Neuromancer | [Crédits détaillés](licenses/Minetest-credits.md) | CC BY-SA 3.0 | terre, composition des faces enherbées |
| grass, grass_side | même distribution | TumeniNodes, paramat | [Crédits](licenses/Minetest-credits.md) | CC BY-SA 3.0 | pelouse et flanc |
| sand, wood, brick, stone_brick, snow | même distribution | VanessaE, BlockMen, Calinou, paramat, Gambit respectivement | [Crédits](licenses/Minetest-credits.md) | CC BY-SA 3.0 | bâtiments, désert, montagne |
| cactus_side, mineral_iron, mineral_coal | même distribution | crédits de la distribution, celeron55 pour les médias non répertoriés | [Crédits](licenses/Minetest-credits.md) | CC BY-SA 3.0 | cactus et filons superposés |
| grass_footstep.1/.2, place_node.1 | Minetest Game | Mito551 | [Crédits](licenses/Minetest-credits.md) | CC BY-SA 3.0 | marche, construction |
| dig_choppy.1 | Freesound via Minetest Game | Sheyvan | [Original](https://freesound.org/people/Sheyvan/sounds/476113/) | CC0 1.0 | coupe du bois |
| dig_cracky.1 | Freesound via Minetest Game | Benboncan | [Original](https://freesound.org/people/Benboncan/sounds/71823/) | CC BY 3.0 | coup de pioche |
| brume.glb, brume.png | Animated Characters 1 | Kenney | [Pack original](https://opengameart.org/content/animated-characters-1) · [Licence](licenses/Kenney-characters.txt) | CC0 | characterMedium, tenue zombieC et animations idle/run convertis en glTF |
| sandstone_brick, sandstone_block, desert_sandstone_block | Minetest Game | paramat (deux premiers), kaeza (grès ocre) | [Textures et notices de la distribution](https://github.com/luanti-org/minetest_game/tree/9e895af6e9feb98332fa1a778001442f5669bc20/mods/default) | CC BY-SA 3.0 | Cour, piliers, façade et dallage du Temple des éclipses. Fichiers PNG d’origine renommés. |
| Fox.glb | Khronos glTF Sample Assets | PixelMannen (modèle), tomkranis (rig et animations), AsoboStudio et scurest (conversion) | [Notice source](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox) | modèle CC0, animation et conversion CC BY 4.0 | deux renards, mise à l’échelle, orientation et cycle de marche à l’exécution |
| Port Town Loop | OpenGameArt | beardalaxy | [Fiche de l’œuvre](https://opengameart.org/content/port-town-loop) | CC0 1.0 | musique optionnelle, volume réduit |
| Three.js, GLTFLoader, SkeletonUtils | Three.js r160 | Three.js Authors | [Bibliothèque](https://github.com/mrdoob/three.js/tree/r160) | MIT | rendu et animation |
| Icône du cristal, Zoé, moulin, abeille, ammonite, lunelle | Astéria | création du projet | dépôt Astéria | créations du projet | PWA et chapitre du moulin |

[Conditions détaillées des médias Minetest](licenses/Minetest-media.txt) · [Attributions du renard et liens légaux](licenses/Fox.md) · [Three.js](licenses/Three.js-LICENSE.txt).

## Sélection pour les itérations suivantes

## Ajouts de la 3.0.0

La vallée charge onze modèles CC0 supplémentaires des deux packs Kenney déjà
licenciés : trois arbres, deux tonneaux, un panneau, trois rochers et deux poissons.
Les GLB sont normalisés sur leur sol et instanciés ; les troncs ont des collisions.
L'inventaire et les empreintes sont dans `assets/kenney-manifest.json`.

Onze narrations WAV générées localement (sept françaises, quatre anglaises) et
trois ambiances procédurales sont distribuées. [Sources et attribution des voix](licenses/Voices.md).
Piper, OR-Tools et NetworkX servent uniquement au développement. Howler.js et
nipplejs sont intégrés dans `platform.js`, avec leurs licences MIT dans `licenses/`.
Les petites constructions, canaux, chariots et couches de fouille restent des
géométries originales adaptées aux manipulations de l'enfant.

Le dragon des Îles de braise, ses ailes animées, les balises et les mécanismes de forge sont des géométries originales du projet, construites dans `ember.js`. Le sol et les fortifications réutilisent l’atlas de textures déjà crédité ci-dessus. Ce chapitre n’utilise pas de modèle, de texture ou de personnage extrait de Minecraft.

Castle Kit et Mini Characters restent des pistes, sans intégration revendiquée. Nature Kit et Game Icons sont désormais intégrés dans la 2.7.0, avec Survival Kit et Interface Sounds.

## Médias intégrés en 2.7.0

Les quatre packs ont été téléchargés depuis le site officiel Kenney. Les 30 modèles GLB sont réellement chargés et instanciés dans le village (56 placements dans la partie de référence). Le [manifeste](assets/kenney-manifest.json) donne les fichiers, sources, licences, tailles et empreintes des modèles. Les médias restent locaux et disponibles dans le cache hors connexion.

| Pack, auteur Kenney | Usage réel | Licence locale |
|---|---|---|
| [Nature Kit](https://kenney.nl/assets/nature-kit) | 17 modèles : fleurs, buissons, herbe, champignons, rochers, cultures, pot, bois empilé, canoë, pagaie et nénuphars | [CC0](licenses/Kenney-nature.txt) |
| [Survival Kit](https://kenney.nl/assets/survival-kit) | 13 modèles : caisses du chariot et de la réserve, outils, établi, enclume, ressources, coffre, tente et foyer ; colormap du pack conservée | [CC0](licenses/Kenney-survival.txt) |
| [Game Icons](https://kenney.nl/assets/game-icons) | Pictogrammes des commandes de réparation ; sélection détaillée dans le manifeste | [CC0](licenses/Kenney-icons.txt) |
| [Interface Sounds](https://kenney.nl/assets/interface-sounds) | 5 sons : sélection, rotation, ouverture, réussite et erreur ; OGG convertis en WAV PCM mono 22 050 Hz pour la distribution | [CC0](licenses/Kenney-sounds.txt) |

La géométrie des bâtiments et des pièces constructibles reste voxel pour permettre pose, minage et sauvegarde. Les grands accessoires fixes ont des collisions ; les petits végétaux suivent leur bloc support. Le village Sketchfab fourni par l’utilisateur a servi de référence visuelle d’architecture. Aucun fichier de ce modèle ni média propriétaire Minecraft n’a été importé. La quantité de packs importés n’est pas présentée comme une preuve de finition commerciale.


## Construction 2.6.0

Les sept solides, leurs pictogrammes SVG, les douze nouvelles textures de matériaux (bois, roches, mosaïque, cuivre et couleurs), les quatre lieux et les quatre personnages sont générés dans le code du projet. Les textures existantes utilisées par les nouveaux solides conservent leurs attributions ci-dessus. Aucun média propriétaire de Minecraft ni nouveau téléchargement externe n’a été ajouté pour cette extension.
