# Mecanismes en moviment

Recurs web per a Tecnologia i Digitalització de 3r d'ESO. Complementa el projecte [Màquines simples, física en acció](https://github.com/AlbertGodina/ms) amb la transmissió del moviment de rotació.

## Versió 1.4 — fases 1–6

- Cinc lliçons navegables: introducció, magnituds, engranatges, politges i corretges, transmissions compostes.
- Formulari de consulta, esquemes vectorials propis, exemples resolts i petites preguntes amb resposta desplegable.
- Interfície adaptable i accessible amb tema clar/fosc independent del repositori original.
- Aplicació estàtica (HTML, CSS, JavaScript), sense dependències externes ni analítica.
- Manifest i service worker per preparar el material sense connexió després d'una primera càrrega correcta per HTTPS o localhost.
- Quatre simuladors: parell d’engranatges, tren de tres o quatre rodes, politges amb corretja oberta o creuada i transmissió composta. Predicció, comprovació, solució i animació a càmera lenta.
- Geometria original amb perfil d’evolvent aproximat, circumferència primitiva visible, joc lateral i arrel alleujada. Model esquemàtic, no constructiu.
- Pràctica autònoma: 30 preguntes conceptuals i 24 plantilles de càlcul amb dades aleatòries, filtres per tema, nivell i tipus, pistes i resolució guiada.
- Cinc reptes de disseny amb diverses solucions vàlides i comprovació de cada requisit.
- Autoavaluació de 10 preguntes equilibrades, amb correcció al final, resultat per tema i revisió guiada.
- Historial local d’intents de pràctica, reptes, prediccions i autoavaluacions, amb filtres i exportació CSV/JSON.
- Quadern digital amb notes per tema, edició, eliminació i exportació CSV.
- Panell d’instal·lació, comprovació detallada de la còpia local, actualitzacions explícites i reparació de la memòria cau.
- Navegació coherent per versió, pàgina de recuperació offline, dreceres PWA i controls tàctils.

**Convenció didàctica:** i = n₂/n₁, sense unitats, amb velocitats en valor absolut. És reductor si i < 1, multiplicador si i > 1 i directe si i = 1. El sentit es calcula per separat. Els càlculs són ideals, sense lliscament ni pèrdues.

## Ús local

```sh
python3 -m http.server 8000
```

Obre http://localhost:8000. Serveix el projecte per HTTP local o HTTPS: les activitats carreguen mòduls i dades que no funcionen necessàriament amb file://. Per a l'ús offline, espera que el peu mostri "Material disponible sense connexió" abans de desconnectar. El navegador pot esborrar la memòria cau si li falta espai.

## Publicació

A GitHub Pages, selecciona **Settings → Pages → Deploy from a branch → main / (root)**. Totes les rutes són relatives i funcionen també sota /mecanismes/. La web no necessita procés de compilació.

## Estructura

```text
index.html             Entrada i navegació
teoria/                Lliçons HTML estàtiques
formulari.html         Resum i procediment de resolució
simuladors/            Quatre laboratoris interactius
exercicis/             Sèries de pràctica filtrables
reptes/                Cinc reptes de disseny
autoavaluacio/         Prova de 10 preguntes
historial/             Registre i estadístiques locals
quadern/               Notes i reflexions
instal-lacio/          Estat, instal·lació i actualitzacions
offline.html           Alternativa per a rutes no desades
assets/css/styles.css  Estil comú
assets/css/laboratori.css  Estil dels simuladors
assets/css/activitats.css  Estil dels exercicis i reptes
assets/js/pwa.js       Tema, registre, instal·lació i diagnòstic PWA
assets/js/app.js       Compatibilitat amb versions anteriors
assets/js/transmissio.mjs  Càlculs purs reutilitzables
assets/js/geometria.mjs    Geometria de dents i corretges
assets/js/simulador.mjs    Controls, prediccions i animació
scripts/genera-esquemes.mjs  Regeneració dels SVG estàtics
assets/js/exercicis.mjs Generadors, filtres i correcció
assets/js/practica.mjs  Interfície de pràctica
assets/js/reptes.mjs    Condicions i validació de dissenys
assets/js/reptes-ui.mjs Interfície de reptes
assets/js/progres.mjs  Persistència local versionada i exportacions
assets/js/seguiment.mjs Utilitats comunes de seguiment
assets/js/*-ui.mjs     Interfícies de reptes i seguiment
assets/img/            Esquemes i icones locals
data/preguntes.json    Banc de 30 preguntes conceptuals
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

Per regenerar les figures: `node scripts/genera-esquemes.mjs`. En modificar el contingut o recursos, actualitza la llista FILES i VERSION de sw.js. Cada versió nova ha de tenir un identificador diferent; cal publicar tots els recursos en el mateix desplegament. La memòria cau és específica de Mecanismes. El repositori ms no és una dependència del projecte i no s'ha de modificar per actualitzar-lo.

Prova d’integració amb Chromium i WebKit: `python3 -m pip install playwright`, `python3 -m playwright install chromium webkit`, `python3 tests/navegador.py chromium` i `python3 tests/navegador.py webkit`. Es pot assignar CHROMIUM_EXECUTABLE si es disposa d’una instal·lació local compatible. Consulteu VALIDACIO_PWA.md per als casos i limitacions.

## Privadesa i seguiment

Les dades es desen al localStorage del navegador, sense comptes ni sincronització. El recompte d’exercicis a la sessió és independent de l’historial persistent. L’autoavaluació es registra només en finalitzar; una prova abandonada no es desa. El percentatge històric compta intents puntuables (incloses rectificacions i blancs de prova), no és una nota oficial. Exporta el CSV filtrat, les notes CSV o totes les dades JSON abans de canviar de dispositiu. El JSON és una còpia per consultar o arxivar, no un format d’importació actual. El botó d’esborrar dades elimina només el progrés del projecte, amb confirmació. En dispositius compartits, no hi introdueixis informació personal.
