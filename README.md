# HUMANITY 2046 · Nuit de l’Info 2026
**Défi D · SMAO#LAB**

**Windows x64** — Suivez le [guide Ubuntu sous WSL](WINDOWS.md), puis exécutez les commandes Linux dans Ubuntu.

**Linux x86-64** — Avec Node 24, npm, DUB et DMD, lancez `sh build.sh && ./server`. Avec LDC, utilisez `sh build.sh --compiler=ldc2 && ./server`. Ouvrez http://127.0.0.1:8082. Si le port est occupé, lancez `./server --port 8090` et ouvrez http://127.0.0.1:8090.

## 1. Sujet et fonctionnalités
Neuf salles associent faits sourcés et futurs imaginés de 2006 à 2046. Explorez les 18 pièces par la frise, le globe ou NOVA. Le musée propose le français par défaut, l’anglais, un mode léger et une navigation au clavier. Le passeport et le livre d’or restent dans le navigateur.

## 2. Qualité et organisation du code
Les sept modules de [source/](source/) séparent données, sélection et service HTTP. Les tests accompagnent les fonctions. D représente **761 lignes sur 2 021 (37,7 %)** selon `wc -l source/*.d app/*.ts app/*.tsx`, tests, textes et lignes vides inclus, hors CSS et fichiers générés.

## 3. Usage du langage D
Structures, contrats et énumérations modélisent la collection immuable. Un template vérifie les traductions. `std.algorithm` filtre et trie les pièces. `std.socket` gère les connexions.

## 4. Architecture et modularité
[React](app/data.ts) charge `/api/salles` et `/api/parcours`. Dans la frise, cherchez « solaire ». La route `/api/recherche` renvoie deux pièces. Les modules http et router transmettent les critères à selection. Le paramètre `room` va de 0 à 8. Sans API, le navigateur filtre les exports de catalogue et parcours inclus dans `out/`.

## 5. Robustesse et gestion des erreurs
Le serveur local de démonstration vérifie les exports, limite les connexions à huit et la lecture à 5 s et 8 Kio. Il renvoie les erreurs 400, 404, 405, 408 et 431. `scope(exit)` libère les ressources.

[Licence MIT du code](LICENSE) · [Crédits et conditions des médias tiers](CREDITS.md)
