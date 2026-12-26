# Anàlisi de ms i evolució del projecte

## Origen

La branca main de AlbertGodina/ms, consultada el 26/12/2026, tenia el commit f5b05644b24b0582bb952ce6a26872eae62c8c54. És una aplicació estàtica d'exercicis, amb index.html, styles.css, script.js i tres fitxers de preguntes. El README descriu pràctica amb feedback immediat i examen de cinc preguntes, amb filtres per etiquetes. No s'han detectat en l'arrel el manifest, service worker ni fitxers de teoria de les fases posteriors que s'havien plantejat. No s'ha escrit en aquest repositori.

## Decisions per a Mecanismes

- Mateixa paleta de color, tipografia serif, formes simples i estructura de navegació austera.
- Lliçons HTML independents, visibles sense JavaScript; navegació lateral i seqüencial.
- Esquemes SVG tècnics originals i geometria compartida amb els simuladors; no són dibuixos constructius.
- Sense estadístiques externes. Totes les dependències són locals perquè es pugui fer servir sense connexió.
- Relació i = n_sortida/n_entrada, direcció independent: +1 igual, -1 contrari.

## Fases següents

| Fase | Arquitectura prevista | Estat |
|---|---|---|
| 3. Simuladors | simuladors/engranatges.html, corretges.html, tren.html, composta.html; importar assets/js/transmissio.mjs i geometria.mjs | Implementat: controls, animació, predicció, càlculs i precàrrega offline |
| 4. Exercicis i reptes | exercicis/ i reptes/; data/preguntes.json amb id, tema, nivell, question, options, correct (índex 0), tags, hint i explanation; assets/js/exercicis.mjs i reptes.mjs | Implementat: 30 preguntes conceptuals, 24 generadors numèrics, 5 reptes, filtres, feedback, resolucions i precàrrega offline |
| 5. Autoavaluació, historial i quadern | autoavaluacio/, historial/ i quadern/; assets/js/progres.mjs; intents amb id de pregunta, resposta, correcció i data; quadern amb text i data; exportació JSON/CSV i opció explícita d'esborrat | Implementat: prova de 10 preguntes, historial filtrable, quadern editable, CSV/JSON, esborrat explícit i precàrrega offline |
| 6. Validació PWA | Ampliar precàrrega amb cada nova pàgina; provar actualització, recàrrega sense xarxa i dispositius | Implementat: còpia de versió coherent, diagnòstic, actualització explícita, recuperació i proves; instal·lació i verificació física segons VALIDACIO_PWA.md |

Les seccions pendents no apareixen com a enllaços inoperants a l'alumnat. Els nous mòduls han d'evolucionar sense introduir comptes ni dependre de serveis externs. La memòria del navegador és local, no identifica l'alumnat ni se sincronitza entre dispositius.
