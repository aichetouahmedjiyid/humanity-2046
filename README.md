# HUMANITY 2046
**Nuit de l’Info 2026 · Musée des réussites de l’humanité · Défi D de SMAO#LAB**

## Sujet et visite
Neuf salles associent chacune un fait documenté à un futur imaginé. Explorez les 18 pièces de 2006 à 2046 par la frise, le globe ou les quatre parcours prédéfinis de NOVA. La galerie du futur rassemble les neuf visions.

Le musée s’ouvre en français. L’anglais, la navigation au clavier et un mode léger sont disponibles. Le passeport conserve les favoris, les badges et les messages dans le navigateur. Cinq pièces visitées débloquent un certificat imprimable. Le livre d’or signale les messages vides et la réinitialisation demande confirmation.

## Lancement local
Sous Linux x86-64, installez Node 24 avec npm et DMD avec DUB. Exécutez ces commandes à la racine du dépôt.

```sh
npm ci && dub test && dub build && npm run check && npm run build
./server
```

Ouvrez http://127.0.0.1:8082. Si le port est occupé, lancez `./server --port 8090` et ouvrez http://127.0.0.1:8090. Avec LDC, ajoutez `--compiler=ldc2` à `dub test` et `dub build`.

## Code et usage de D
Les sept modules de [source/](source/) séparent catalogue, filtres, parcours, HTTP, routage, fichiers et démarrage. D utilise des données immuables, des contrats, des énumérations et un template de validation bilingue.

**761 lignes de D sur 2 021 (37,7 %)** selon `wc -l source/*.d app/*.ts app/*.tsx`, tests et lignes vides inclus, hors CSS et fichiers générés.

## Architecture et robustesse
[Next.js](app/) interroge le serveur local de démonstration en D. Essayez `/api/recherche?q=solaire`, `/api/parcours` ou `/api/salles?room=4&year=2032&continent=Afrique` (`room` va de 0 à 8).

Le serveur vérifie les exports, limite les connexions à huit et la lecture à 5 s et 8 Kio. En hébergement statique, publiez le contenu de `out/`. Sans API, le navigateur filtre les données exportées par D.

Code sous [licence MIT](LICENSE). Les [médias tiers](CREDITS.md) conservent leurs propres conditions d’utilisation.
