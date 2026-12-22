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
- `js/main.js` — état de la page (ambiance, pluie, musique, ville du programme) et API `window.KMD`.
- `data/dates.json` — le programme, généré depuis le planning xlsx et rangé par semaine (voir Fonctionnement).
- `assets/img/` — logo, visuels du casting (`cast-*`), affiches (`affiche-*`), voiture, pluie.
- `assets/audio/` — le morceau, chargé seulement au clic.
- `assets/fonts/McDo/` — Speedee Light, Regular, Bold : police officielle McDonald's, seule police de la page. Les fichiers Anton et Barlow encore présents dans `assets/fonts/` ne sont plus utilisés.

Sections (`id`) : `top` (hero : slider des activités), `programme`, `spicy`, `app` (Spin & Win), `siyara` (voiture), `famille` (Happy Meal Pokémon), `delivery`, pied de page.

## Fonctionnement

- La racine est `<div id="kmd" class="kmd …">`. `render()` dans `js/main.js` pose les classes `is-day` / `is-night`, `is-rain`, `is-playing` ; tout le reste se règle en CSS à partir de ces classes.
- **Sections image + texte en 50 / 50** (`#app`, `#delivery`) : classes `.duo` (conteneur flex), `.duo-col` (chaque bloc), `.duo-img` (bloc image). Sous 768 px, les blocs s'empilent dans l'ordre du HTML. Une nouvelle section du même type doit les réutiliser.
- **Arrondi des boutons** : 11 px pour tous les boutons (`.btn`, barre du haut, flèches du slider, liste des villes), réglé par une seule variable `--btn-radius` sur `.kmd` dans `css/styles.css`. Un nouveau bouton doit l'utiliser (`border-radius:var(--btn-radius)`). Le groupe Auto/Jour/Nuit est arrondi comme un seul bloc (`.mode-group`).
- **Menu** : au-dessus de 1250 px, les liens de rubrique (`.links#kmd-menu`) sont dans la barre du haut. Sous 1250 px, ils sont masqués et le bouton `.menu-btn` (`data-act="menu"`, juste à droite du lecteur) les ouvre en panneau sous la barre. L'état est `state.menu`, rendu par la classe `is-menu` sur la racine et par `aria-expanded` sur le bouton. Le panneau se ferme quand on choisit une rubrique, avec Échap ou au clic en dehors de la barre. Sous 760 px, le logo est centré sur sa propre ligne, les boutons sont centrés en dessous et la barre a 14 px de marge basse. Sur mobile, tous les boutons restent sur une ligne : sous 400 px, l'égaliseur du lecteur est masqué ; sous 340 px, « Chta » n'affiche plus que son icône (`.nav-lbl`).
- **Sections sur mobile** (sous 768 px) : les colonnes de texte (`.sec-txt` : Fel restau, Spicy, F l'app, En famille, McDelivery) sont centrées comme le hero. Les badges App Store et Google Play sont toujours côte à côte, à la même taille (191 px au plus, réduits ensemble si l'écran est étroit). Dans F l'app, le bloc « Télécharge l'application » est un encadré clair, foncé en ambiance nuit.
- **Titres de section** : les `<h2>` des sections (Fel restau, Spicy, F l'app, Collection, McDelivery) portent la seule classe `.titre-section` : même police, même taille (76 px max, 64 px max sur mobile), interlignage .94. Deuxième ligne dans un `<span>` à la même taille, en jaune `#FFBC0D` ou `.head2` sur fond clair. Modèle : `#delivery`. Pas de taille en `style` sur ces titres. Exception voulue : le titre de la voiture (`#siyara`) reste un titre-vedette à part, très grand (jusqu'à 150 px), incliné, tout en blanc avec ombre rouge.
- Boutons pilotés par attributs : `data-mode`, `data-act="rain|music"`. Blocs conditionnels : `data-if="rain|playing|paused"`.
- **Hero = slider de 7 écrans** (`.sl[data-sl="0…6"]`) : logo, puis une activité par écran. Il avance tout seul toutes les 5,5 s (`SLIDE_MS` dans `js/main.js`, à garder égal à la durée de `hs-fill` dans le CSS), se met en pause au survol de la souris, se pilote par les onglets (`.hs-tab[data-go]`), les flèches et le balayage au doigt. L'écran actif porte la classe `on` ; toutes les animations d'entrée sont en CSS (`.sl.on …`).
- **Musique** : elle démarre toute seule (`startMusic`). Les navigateurs bloquent le son avant un premier geste : dans ce cas elle part au premier clic ou toucher. Le bouton de la barre du haut sert à la couper. Dans l'app, la vue web doit autoriser le son sans geste (voir le commentaire dans `js/main.js`).
- **Programme** : une seule semaine affichée, choisie en dur dans `index.html` par `<section id="programme" data-semaine="1">` (1 à 7 = S1 à S7 du planning ; changer ce chiffre pour passer à la semaine suivante). Un seul filtre : la ville (`select[data-ville-select]`, `state.ville`), précédée d'une option « Choisis ta ville » (`''`, non sélectionnable) puis de « Tout » (`'all'`). Au chargement, aucune ville n'est choisie : la liste est masquée et le message `[data-prog-choix]` invite à choisir une ville. Choisir « Tout » affiche toute la semaine. `KMD_CONFIG.ville` peut imposer une ville ou `'all'` au chargement. Chaque ligne affiche le nom de sa ville (`.prog-cite`) : à partir de 601 px, chaque ligne est une grille date | animation | ville, la ville toujours à droite sur la même ligne ; en dessous (mobile), la ville passe au-dessus de la date. `buildProgramme()` dans `js/main.js` construit les lignes de cette semaine à partir de `data/dates.json`, puis `render()` n'affiche que celles de la ville choisie ; si aucune ne correspond, le message `[data-prog-vide]` s'affiche. Une semaine qui n'existe pas affiche le message d'erreur de chargement, avec la cause dans la console. Le JSON ne se modifie pas à la main : il est régénéré depuis `sources/dates/Planning Animations musicale Jamal.xlsx` avec `python3 sources/dates/planning_to_json.py` (depuis la racine du projet, nécessite `openpyxl`). Structure : `semaines.s1` … `s7` (S1 à S7 du planning), chacune avec `du`, `au` et `jours[] = { date, jour, animations[] = { ville, site, type } }` ; plus `villes[]` et `types`. Cinq types : `live` (Live band : toute cellule C1, C2… C6, quel que soit le style écrit dessous), `dj` (dont « DJ local »), `karaoke`, `ahwach`, et `enfants` (« Activités et animations pour enfants »). Le type `enfants` ne vient pas du xlsx : le script l'ajoute chaque mercredi, samedi et dimanche de la semaine calendaire (lundi à dimanche) de chaque semaine S1…S7, dans les restaurants de sa liste `ENFANTS` (fonction `add_enfants`) ; les semaines s'étendent donc du mercredi au dimanche. Attention : `dates.json` contient une retouche manuelle (« Tanger Malabata » au lieu de « Tanger Marjane » pour une ligne) qu'une régénération depuis le xlsx effacerait. Les noms de villes et de sites sont harmonisés dans les tables du script. La page doit être servie en HTTP (pas en `file://`) pour charger le JSON.
- Réglages d'intégration : `window.KMD_CONFIG` (voir README.md). API pour l'app hôte : `KMD.setRain()`, `KMD.setMode()`, `KMD.toggleMusic()`, `KMD.goTo(n)`, `KMD.setVille(id)`.

## Règles de marque (à respecter)

- **Logo** : `assets/img/crazy-days-kayn-may-dar.svg` est le logotype validé par le client. Ne pas le redessiner, le recolorer, le déformer ni lui ajouter d'effet autre qu'une ombre portée.
- **Logo McDonald's** (`mcdonalds-badge.svg`) : jamais collé au logotype ni intégré dedans ; ne pas utiliser les arches comme lettre.
- **Pas d'imagerie de Noël** ni de fête étrangère (sapins, neige, flocons, cadeaux de Noël).
- **Badges App Store et Google Play** (`assets/img/badges/`) : fichiers officiels d'Apple et de Google, à utiliser tels quels (pas d'arrondi, de recoloration ni de redessin).
- **Personnages sous licence** (Pokémon, etc.) : ne jamais les redessiner ni les générer ; n'utiliser que les fichiers officiels fournis, tels quels.
- **Pas de références à d'autres aliments** que ceux de McDonald's.
- **Pas de texte violet**. Couleurs : rouge `#DB0007`, jaune `#FFBC0D`, crème `#FFF6DC`, nuit `#1B0652` / `#1A0530`.
- **Typographie** : Speedee, police officielle McDonald's, partout. Deux familles dans `css/styles.css` : `'Speedee'` pour le texte (300 = Light, 400 à 600 = Regular, 700 à 900 = Bold) et `'Speedee Titre'` pour les titres, toujours en Bold quel que soit le poids demandé. Speedee n'est pas condensée : un titre long doit être vérifié en 1440, 1024 et 390 px (tailles des titres du hero dans `.sl-txt h2`, des titres de section dans `.titre-section`).
- Les textes sont en français et en darija (écrite en lettres latines). Ne pas réécrire les lignes en darija sans validation.
- Communication enfants : ne jamais inciter un enfant à manger ou à demander.

## Contenu provisoire (ne pas présenter comme définitif)

Dates et restaurants du programme, dates de campagne, code promo « KAYNMAYDAR », « Tirage fin janvier », liens des boutons (ancres internes), mentions légales entre crochets, visuels du casting (maquettes), visuel du Jetour T2, droits du morceau de Shayfeen. Détail dans README.md.

## Vérifications avant de dire que c'est fini

- Ouvrir la page en 1440 px et en 390 px de large, en ambiance jour, nuit et pluie.
- Tester : slider du hero (avance seul, onglets, flèches, pause au survol), programme (semaine de `data-semaine`, choix de la ville), badges App Store et Google Play, son, aucun message d'erreur dans la console.
- Les animations doivent se couper avec `prefers-reduced-motion`.
- Non testé à ce jour : l'app McDonald's, de vrais téléphones iOS/Android, l'option météo.
