# GUINDIMA TOUBA

Application web pour se localiser à Touba et Mbacké à partir des grands repères : mosquées, marchés, gares, hôpital, quartiers.

Prototype. Les positions viennent d'OpenStreetMap et restent à vérifier sur le terrain. Les distances sont à vol d'oiseau.

## Ajouter un lieu

Dans `data.js`, copiez une ligne de `REPERES`, puis changez `id`, `nom`, `de`, `cat`, `ville`, `lat` et `lon`.

## Essayer sur un ordinateur

```bash
python3 -m http.server 8000
```

Puis ouvrez http://localhost:8000.

## Mise en ligne

GitHub Pages : Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Crédits

Données et fond de carte © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL). Carte : [Leaflet](https://leafletjs.com) (licence dans `vendor/leaflet-LICENSE`).
