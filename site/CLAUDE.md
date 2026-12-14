# Crazy Days — Kayn May Dar (landing page McDonald's Maroc)

Landing page de la campagne hiver 26/27 de McDonald's Maroc, opération « Crazy Days », signature « Kayn May Dar ».
Agence : Tribal DDB Maroc. Univers visuel : Garip Studio (version rouge, dégradé violet → rouge → jaune).
Destination prévue : une vue web dans l'app McDonald's, et une URL publique.

## Lancer le projet

```bash
python3 -m http.server 8000   # puis http://localhost:8000
```

Aucun build, aucun paquet à installer. Ne pas en ajouter sans demander.

## Structure

- `index.html` — toute la page, section par section (voir les ancres ci-dessous). Les styles de mise en page sont en attributs `style` : c'est un export de maquette, à factoriser en classes au fil des retouches, pas d'un seul coup.
- `css/styles.css` — polices, variables de thème, ambiances jour/nuit/pluie, animations.
- `js/main.js` — état de la page (ambiance, pluie, musique, filtre du programme, roue) et API `window.KMD`.
- `assets/img/` — logo, visuels du casting (`cast-*`), affiches (`affiche-*`), voiture, pluie.
- `assets/audio/` — le morceau, chargé seulement au clic.
- `assets/fonts/` — Anton, Barlow, Barlow Condensed (auto-hébergées).

Sections (`id`) : `top` (hero : slider des activités), `programme`, `spicy`, `app` (Spin & Win), `siyara` (voiture), `famille` (Happy Meal Pokémon), `delivery`, pied de page.

## Fonctionnement

- La racine est `<div id="kmd" class="kmd …">`. `render()` dans `js/main.js` pose les classes `is-day` / `is-night`, `is-rain`, `is-playing` ; tout le reste se règle en CSS à partir de ces classes.
- Boutons pilotés par attributs : `data-mode`, `data-filter`, `data-act="rain|music|spin"`. Blocs conditionnels : `data-if="rain|playing|paused"`.
- **Hero = slider de 7 écrans** (`.sl[data-sl="0…6"]`) : logo, puis une activité par écran. Il avance tout seul toutes les 5,5 s (`SLIDE_MS` dans `js/main.js`, à garder égal à la durée de `hs-fill` dans le CSS), se met en pause au survol de la souris, se pilote par les onglets (`.hs-tab[data-go]`), les flèches et le balayage au doigt. L'écran actif porte la classe `on` ; toutes les animations d'entrée sont en CSS (`.sl.on …`).
- **Musique** : elle démarre toute seule (`startMusic`). Les navigateurs bloquent le son avant un premier geste : dans ce cas elle part au premier clic ou toucher. Le bouton de la barre du haut sert à la couper. Dans l'app, la vue web doit autoriser le son sans geste (voir le commentaire dans `js/main.js`).
- Le programme est en dur dans `index.html` (`<li class="row" data-type="live|dj|famille">`).
- Réglages d'intégration : `window.KMD_CONFIG` (voir README.md). API pour l'app hôte : `KMD.setRain()`, `KMD.setMode()`, `KMD.toggleMusic()`, `KMD.goTo(n)`.

## Règles de marque (à respecter)

- **Logo** : `assets/img/crazy-days-kayn-may-dar.svg` est le logotype validé par le client. Ne pas le redessiner, le recolorer, le déformer ni lui ajouter d'effet autre qu'une ombre portée.
- **Logo McDonald's** (`mcdonalds-badge.svg`) : jamais collé au logotype ni intégré dedans ; ne pas utiliser les arches comme lettre.
- **Pas d'imagerie de Noël** ni de fête étrangère (sapins, neige, flocons, cadeaux de Noël).
- **Personnages sous licence** (Pokémon, etc.) : ne jamais les redessiner ni les générer ; n'utiliser que les fichiers officiels fournis, tels quels.
- **Pas de références à d'autres aliments** que ceux de McDonald's.
- **Pas de texte violet**. Couleurs : rouge `#DB0007`, jaune `#FFBC0D`, crème `#FFF6DC`, nuit `#1B0652` / `#1A0530`.
- **Typographie** : Anton tient lieu de Speedee Condensed Bold en attendant les fichiers officiels.
- Les textes sont en français et en darija (écrite en lettres latines). Ne pas réécrire les lignes en darija sans validation.
- Communication enfants : ne jamais inciter un enfant à manger ou à demander.

## Contenu provisoire (ne pas présenter comme définitif)

Dates et restaurants du programme, dates de campagne, code promo « KAYNMAYDAR », lots de la roue, « Tirage fin janvier », liens des boutons (ancres internes), mentions légales entre crochets, visuels du casting (maquettes), visuel du Jetour T2, droits du morceau de Shayfeen. Détail dans README.md.

## Vérifications avant de dire que c'est fini

- Ouvrir la page en 1440 px et en 390 px de large, en ambiance jour, nuit et pluie.
- Tester : slider du hero (avance seul, onglets, flèches, pause au survol), filtres du programme, roue, son, aucun message d'erreur dans la console.
- Les animations doivent se couper avec `prefers-reduced-motion`.
- Non testé à ce jour : l'app McDonald's, de vrais téléphones iOS/Android, l'option météo.
