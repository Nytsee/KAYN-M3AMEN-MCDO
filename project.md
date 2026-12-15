# Passation — landing page « Crazy Days · Kayn May Dar »

McDonald's Maroc, campagne hiver 26/27. Agence : Tribal DDB Maroc.
État au 11 décembre 2026.

Ce dossier contient tout ce qu'il faut pour reprendre le développement : le site complet, ses assets et le kit logo officiel.

## Contenu du dossier

```
project.md          ← ce document : commencer par lui
site/               ← la landing page, prête à ouvrir
  index.html          toute la page
  css/styles.css      polices, couleurs, ambiances jour/nuit/pluie, animations
  js/main.js          slider, ambiance, pluie, musique, programme par ville, API window.KMD
  data/dates.json     le programme par semaine (s1 à s7), généré depuis sources/dates/
  assets/img/         logo, casting, affiches, voiture, pluie
  assets/audio/       le morceau de Shayfeen
  assets/fonts/McDo/  Speedee (police officielle McDonald's)
  README.md           intégration dans l'app et réglages
  CLAUDE.md           consignes du projet et règles de marque (à lire même sans Claude)
sources/dates/      ← planning des animations (xlsx) et planning_to_json.py qui produit site/data/dates.json
sources/logo-kit/   ← kit logo livré par l'agence
  1_Logo_impression/  logo en PSD, EPS, PDF, SVG et PNG HD transparent
  2_Applications/     mises en situation (appli, borne, vitrine, sac, Happy Meal)
```

Le SVG du kit est identique à `site/assets/img/crazy-days-kayn-may-dar.svg`.

## Démarrer

Aucune installation, aucun build. Dans le dossier `site` :

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. N'importe quel serveur de fichiers statiques convient.

À lire ensuite, dans cet ordre :
1. `site/CLAUDE.md` : fonctionnement de la page et règles de marque à respecter.
2. `site/README.md` : intégration dans l'app McDonald's et réglages (`window.KMD_CONFIG`).

## Ce qui est fait et vérifié

Vérifié le 11 décembre 2026 dans Chrome, en 1440 px et en 390 px, en ambiance jour, nuit et pluie :

- Toutes les sections s'affichent : slider du haut, programme, Spicy, Spin & Win, voiture, Happy Meal Pokémon, Delivery, pied de page.
- Aucune erreur dans la console, aucune image cassée, pas de défilement horizontal sur mobile.
- Slider : il avance seul toutes les 5,5 s, les onglets et les flèches marchent, il se met en pause au survol.
- Programme (14 décembre 2026) : 280 animations sur 7 semaines générées depuis le planning xlsx dans `site/data/dates.json`. La page n'affiche que la semaine choisie par `data-semaine` sur `<section id="programme">` filtrée par ville (« Tout » par défaut), avec le nom de la ville sur chaque ligne. Testé avec les semaines 1, 5 et 7 : chaque ville affiche exactement ses animations de la semaine ; testé en 1440 px et 390 px, jour, nuit et pluie, sans erreur.
- Section F l'app (15 décembre 2026) : la roue de démo est retirée, remplacée par « Télécharge l'application » et les badges officiels App Store et Google Play, cliquables (nouvel onglet). Les mêmes badges remplacent « Je tente ma chance » dans la section voiture, et les boutons « Télécharger l'app » / « Trouver mon restaurant » du pied de page, sous le titre « Télécharger l'application maintenant ! ».
- Son : il démarre seul, se coupe et se relance avec le bouton.
- Animations réduites (`prefers-reduced-motion`) : tout reste visible, la voiture est à sa place. Testé en appliquant les mêmes règles CSS dans la page, pas en changeant le réglage du système.

Corrigé le 11 décembre 2026, dans `css/styles.css` :
- Sur mobile, le bandeau pluie « Chta kat-tih ? … » passait sous la photo du casting. Il est maintenant au-dessus.
- Sur ordinateur, ce bandeau ne réagissait pas au clic : le haut de la barre de navigation du slider le recouvrait. Cette barre laisse maintenant passer les clics.

## Reste à faire

**Points connus dans le code**
- Si l'app change la durée d'un écran du slider (`slideMs`), la barre de progression reste réglée sur 5,5 s dans le CSS (`hs-fill`, `.hs-tab.on .bar i`). Il faut alors changer les deux.
- Sur mobile, les onglets du slider font 28 px de haut, sous les 44 px conseillés pour le doigt. Le balayage compense.
- Les noms des restaurants et le pied de page sont en `#E9DEFF`, un blanc légèrement lavande. À faire valider face à la règle « pas de texte violet ».
- Les mises en page sont encore en attributs `style` dans `index.html` (export de maquette). Les ranger en classes petit à petit, au fil des retouches.

**Contenu provisoire à remplacer avant mise en ligne**
- Le programme vient du planning xlsx (`sources/dates/`) : à régénérer à chaque nouvelle version du planning. Passer `data-semaine` à la semaine suivante dans `index.html` chaque semaine. Points à valider : les horaires (absents du planning), les dates de janvier (saisies en 2026 dans le planning, passées en 2027), l'orthographe des villes et sites.
- Les dates de campagne, le code promo « KAYNMAYDAR », « Tirage fin janvier ».
- Le lien « Commander », qui pointe pour l'instant vers une ancre de la page.
- Les mentions légales, le règlement du jeu et les mentions Pokémon et Tabasco, entre crochets dans le pied de page.
- Les photos du casting (maquettes) : à remplacer par les images du shooting final.
- Le visuel du Jetour T2 : à faire valider par la marque.
- Police : Speedee (officielle McDonald's) sur toute la page ; Anton et Barlow ne sont plus utilisées.
- Les textes en darija : propositions à faire valider. Ne pas les réécrire sans validation.

**Droits à obtenir**
- Le morceau de Shayfeen, « Wach Kayn Maydar » (prod. Yo Asel), pour cet usage.

**Jamais testé**
- La page dans l'app McDonald's (vue web iOS et Android).
- De vrais iPhone et téléphones Android, dont le balayage au doigt et l'entrée de la voiture sur Safari iOS.
- L'option météo (`weather: true`).

## Règles de marque (résumé)

Le détail est dans `site/CLAUDE.md`. L'essentiel :
- Ne jamais redessiner, recolorer ni déformer le logo Crazy Days. Seule une ombre portée est permise.
- Le logo McDonald's ne touche jamais le logotype et n'y est jamais intégré.
- Pas d'imagerie de Noël : sapins, neige, flocons, cadeaux.
- Les Pokémon : uniquement les fichiers officiels, tels quels, jamais redessinés ni générés.
- Aucun autre aliment que ceux de McDonald's.
- Pas de texte violet. Couleurs : rouge `#DB0007`, jaune `#FFBC0D`, crème `#FFF6DC`, nuit `#1B0652` / `#1A0530`.
- Ne jamais inciter un enfant à manger ou à demander.
