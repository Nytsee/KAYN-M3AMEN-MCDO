# Crazy Days — landing page « Kayn May Dar »

Page autonome : `index.html`, `css/styles.css` et `js/main.js`, aucun framework, aucune dépendance externe, aucune étape de build.
Tout est dans `assets/` (images, polices, son). Poids total : environ 6 Mo, dont 3,9 Mo pour le morceau. Comme le son démarre tout seul, le morceau est téléchargé dès l'ouverture de la page (sauf avec `autoplayMusic: false`, où il ne se charge qu'au clic sur le bouton).

## Intégration

0. Pour la voir en local : `python3 -m http.server 8000` dans ce dossier, puis ouvrir http://localhost:8000.
1. Déposer le dossier tel quel sur un hébergement HTTPS (les chemins sont relatifs).
2. Dans l'app, ouvrir l'URL de `index.html` dans une vue web (WKWebView sur iOS, WebView sur Android), depuis une bannière ou une tuile.
3. Le son démarre tout seul. Un navigateur le bloque tant que la personne n'a pas touché la page : il part alors au premier clic ou toucher. Pour qu'il parte dès l'ouverture dans l'app, la vue web doit l'autoriser : sur iOS `allowsInlineMediaPlayback` et `mediaTypesRequiringUserActionForPlayback = []`, sur Android `setMediaPlaybackRequiresUserGesture(false)`.

## Réglages (facultatifs)

À déclarer avant `js/main.js` :

```html
<script>
  window.KMD_CONFIG = {
    nightFrom: 18,          // heure de passage en ambiance nuit
    nightTo: 7,             // heure de retour en ambiance jour
    weather: true, lat: 33.57, lon: -7.59  // pluie réelle via Open-Meteo, selon la position transmise par l'app
  };
</script>
```

L'app hôte peut aussi piloter la page : `KMD.setRain(true)`, `KMD.setMode('auto' | 'day' | 'night')`, `KMD.toggleMusic()`, `KMD.goTo(3)` (écran du slider), `KMD.setVille('marrakech')` (ville du programme).

Autres réglages : `ville` (ville affichée par défaut dans le programme, ex. `'rabat-sale'` ; `'all'` = « Tout » par défaut ; ids dans `data/dates.json`), `slideMs` (durée d'un écran du slider, 5500 par défaut) et `autoplayMusic: false` pour que le son ne démarre pas tout seul.

## Logo

- `assets/img/crazy-days-kayn-may-dar.svg` : logotype validé par le client (sans feux d'artifice, contour rouge et liseré blanc). Ne pas le redessiner ni le recolorer ; les fichiers d'impression (PDF, EPS, PSD) sont livrés à part.
- Le logo McDonald's (`mcdonalds-badge.svg`) ne doit ni toucher le logotype ni y être intégré.

## À remplacer avant mise en ligne

- **Programme** : la page n'affiche qu'une semaine, choisie dans `index.html` par `data-semaine="1"` sur `<section id="programme">` (1 à 7) : à changer chaque semaine. Données : `data/dates.json`, rangé par semaine (s1 à s7) et généré depuis le planning xlsx (`python3 sources/dates/planning_to_json.py`). Les dates de janvier sont saisies en 2026 dans le planning ; le script les passe en 2027 (seule année où elles tombent les jours indiqués) : à faire corriger dans le fichier source. Pas d'horaires dans le planning : la colonne heure a été retirée. Orthographe des villes et sites harmonisée (Mohammédia, Berkane, Laâyoune, Aïn Diab…) : à faire valider.
- **Dates de la campagne**, **code promo « KAYNMAYDAR »**, **« Tirage fin janvier »** : exemples.
- **Voiture** : visuel du Jetour T2 fourni par l'agence (`assets/img/jetour-t2.webp`), à faire valider par la marque.
- **Typographie** : Anton tient lieu de Speedee Condensed Bold ; remplacer les fichiers de `assets/fonts/` et la règle `@font-face`.
- **Badges App Store et Google Play** (section F l'app, `.store` dans `index.html`) : liens vers les fiches de l'app McDonald's (App Store `id1217507712`, Google Play `com.mcdonalds.mobileapp`), ouverts dans un nouvel onglet. Ce sont les badges officiels en français (`assets/img/badges/`, SVG 191 × 57), à ne pas modifier. Ils apparaissent deux fois : section F l'app et section voiture (`#siyara`).
- **Liens** : « App Store », « Google Play » du pied de page, « Commander », « Trouver mon restaurant » pointent vers des ancres de la page.
- **Mentions légales**, règlement du jeu, mentions Pokémon et Tabasco : entre crochets dans le pied de page.
- **Textes en darija** : propositions à valider.

## Effets

- **Spicy** : braises, flammes et halo de chaleur, en CSS pur.
- **Pokémon** : éclairs et reflet brillant sur les affiches, en CSS pur. Aucun personnage n'est redessiné.
- **Voiture** : le Jetour entre par la gauche au fil du défilement (animations liées au défilement, Chrome et Android récents). Sur les navigateurs qui ne les gèrent pas, dont certaines versions de Safari iOS, il entre une seule fois au chargement de la page : à tester sur iPhone.
- Tous les effets se coupent si l'appareil demande de réduire les animations.

## Non testé

- La page a été testée dans Chrome (bureau et mobile simulé) : ambiances, pluie, son, programme.
- Elle n'a pas été testée dans l'app McDonald's ni sur de vrais téléphones iOS/Android.
- L'option météo (`weather: true`) n'a pas été testée.

## Droits

- Musique : Shayfeen, « Wach Kayn Maydar » (prod. Yo Asel) — droits à obtenir pour cet usage.
- Visuels du casting : maquettes ; à remplacer par les images du shooting final.
- Polices Anton, Barlow et Barlow Condensed : licence SIL Open Font.
