# Mecanismes en moviment

Recurs web per a Tecnologia i Digitalització de 3r d'ESO. Complementa el projecte [Màquines simples, física en acció](https://github.com/AlbertGodina/ms) amb la transmissió del moviment de rotació.

## Versió 1.1 — fases 1, 2 i 3

- Cinc lliçons navegables: introducció, magnituds, engranatges, politges i corretges, transmissions compostes.
- Formulari de consulta, esquemes vectorials propis, exemples resolts i petites preguntes amb resposta desplegable.
- Interfície adaptable i accessible amb tema clar/fosc independent del repositori original.
- Aplicació estàtica (HTML, CSS, JavaScript), sense dependències externes ni analítica.
- Manifest i service worker per preparar el material sense connexió després d'una primera càrrega correcta per HTTPS o localhost.
- Quatre simuladors: parell d’engranatges, tren de tres o quatre rodes, politges amb corretja oberta o creuada i transmissió composta. Predicció, comprovació, solució i animació a càmera lenta.
- Geometria original amb perfil d’evolvent aproximat, circumferència primitiva visible, joc lateral i arrel alleujada. Model esquemàtic, no constructiu.
- Base de càlcul i contracte de persistència local per a les fases posteriors.

**Convenció didàctica:** i = n₂/n₁, sense unitats, amb velocitats en valor absolut. És reductor si i < 1, multiplicador si i > 1 i directe si i = 1. El sentit es calcula per separat. Els càlculs són ideals, sense lliscament ni pèrdues.

## Ús local

```sh
python3 -m http.server 8000
```

Obre http://localhost:8000. Es pot obrir directament index.html si no cal instal·lar ni utilitzar el service worker. Per a l'ús offline, espera que el peu mostri "Material disponible sense connexió" abans de desconnectar. El navegador pot esborrar la memòria cau si li falta espai.

## Publicació

A GitHub Pages, selecciona **Settings → Pages → Deploy from a branch → main / (root)**. Totes les rutes són relatives i funcionen també sota /mecanismes/. La web no necessita procés de compilació.

## Estructura

```text
index.html             Entrada i navegació
teoria/                Lliçons HTML estàtiques
formulari.html         Resum i procediment de resolució
simuladors/            Quatre laboratoris interactius
assets/css/styles.css  Estil comú
assets/css/laboratori.css  Estil dels simuladors
assets/js/app.js       Tema i registre del service worker
assets/js/transmissio.mjs  Càlculs purs reutilitzables
assets/js/geometria.mjs    Geometria de dents i corretges
assets/js/simulador.mjs    Controls, prediccions i animació
scripts/genera-esquemes.mjs  Regeneració dels SVG estàtics
assets/js/progres.mjs  Contracte de persistència versionat
assets/img/            Esquemes i icones locals
data/preguntes.json    Mostra de dades per a futures activitats
manifest.webmanifest  Metadades PWA
sw.js                  Precàrrega i memòria cau offline
tests/                 Proves de càlcul i estructura
FULL_DE_RUTA.md        Arquitectura de les fases següents
```

## Validació

```sh
node --test tests/*.test.mjs
python3 tests/estructura.py
```

## Manteniment

Per regenerar les figures: `node scripts/genera-esquemes.mjs`. En modificar el contingut o recursos, actualitza la llista FILES i la versió CACHE de sw.js. La memòria cau és específica de Mecanismes. El repositori ms no és una dependència del projecte i no s'ha de modificar per actualitzar-lo.

Prova d'integració opcional en navegador (requereix Playwright i el seu Chromium instal·lats): `python3 tests/navegador.py`. Aquesta prova està preparada però no s'ha pogut executar en l'entorn inicial perquè no hi ha el binari del navegador.
