# HUMANITY 2046 · Nuit de l’Info 2026 · SMAO#LAB

## Sujet
Neuf salles associent des faits sourcés à des futurs imaginés entre 2006 et 2046. Une galerie réunit les visions, une sélection temporaire explore l’Afrique. Visite en français par défaut ou en anglais, au clavier, avec globe ou vue légère.

## Code
Les sept modules de source/ séparent données, sélection, parcours, protocole HTTP, routage, fichiers et démarrage. Mesure avec `wc -l source/*.d app/*.ts app/*.tsx` incluant tests, textes et lignes vides, hors CSS et fichiers générés. D représente 761 lignes sur 2 021 (37,7 %), contre 207 sur 1 244 auparavant (16,6 %).

## Usage du D
Structures immuables, contrats et énumérations modélisent les pièces. Un template vérifie les traductions. Les algorithmes de la bibliothèque standard filtrent, trient et sérialisent les résultats. NOVA propose quatre parcours prédéfinis.

## Architecture
Next.js interroge le serveur local de démonstration en D. Essayer `/api/salles?room=4&year=2032&continent=Afrique` (`room` va de 0 à 8), `/api/parcours` et `/api/recherche?q=solaire`. Sans API, le navigateur filtre les exports JSON produits par D. Le passeport reste local.

Sous Linux x86-64, installer DMD avec DUB et Node 24 avec npm. Depuis ce dossier, exécuter :

```sh
npm ci && dub test && dub build && npm run check && npm run build
./server --host 127.0.0.1 --port 8082
```

Ouvrir http://127.0.0.1:8082. Si le port est occupé, lancer `./server --port 8090` et ouvrir http://127.0.0.1:8090. Avec LDC, ajouter `--compiler=ldc2` à `dub test` et `dub build`. Pour un hébergement statique, publier uniquement le contenu de `out/` déjà construit. La démonstration de l’API nécessite le serveur D.

## Robustesse
Contrôle des exports, erreurs HTTP explicites, quatre workers, huit connexions acceptées maximum, lecture limitée à cinq secondes et 8 Kio. Tests unitaires des données, parcours, filtres, ressources et requêtes. Crédits dans CREDITS.md.
