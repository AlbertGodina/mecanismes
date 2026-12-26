# Validació de la PWA · versió 1.4

## Proves reproduïbles

- `node --test tests/*.test.mjs`: regressió de càlculs i geometria, progrés local i proves del codi del service worker en un entorn simulat (precàrrega, versió esperant, canvis de connexió, àlies, rutes desconegudes i reparació).
- `python3 tests/estructura.py`: totes les pàgines i fitxers locals, manifest i dimensions d'icones.
- `python3 tests/navegador.py chromium` i `python3 tests/navegador.py webkit`: navegador Playwright real; totes les pàgines en quatre amplades (320, 768, 1366 i 1440 px), servidor temporal inaccessible (tancament de connexions TCP), mode offline del context a Chromium, simuladors, exercicis, reptes, autoavaluació, exportació, quadern i historial. Actualització del worker d'una còpia temporal i comprovació de conservació de dades.
- Per a la prova de navegador, instal·leu Playwright i els binaris prèviament. No utilitza ni altera dades d'alumnat.

## Prova física abans de desplegar a l’aula

| Dispositiu | Navegador | Comprovacions |
|---|---|---|
| Chromebook | Chrome | Desat complet, icona si la política del centre ho permet, treball offline, actualització |
| Ordinador | Chrome / Edge | Instal·lació, mida de finestra, teclat, exportació CSV/JSON |
| Mòbil / tauleta Android | Chrome | Controls tàctils, pantalla vertical i horitzontal, mode avió |
| iPhone / iPad | Safari | Afegir a pantalla d'inici, obrir la icona, esperar la còpia completa, mode avió, teclat |

### Seqüència de comprovació

1. Obriu el web amb connexió i aneu a Instal·lació i ús sense connexió.
2. Confirmeu la versió i que tots els recursos estan verificats. Opcionalment instal·leu l'aplicació i torneu a verificar-la des de la icona.
3. Amb mode avió, tanqueu i torneu a obrir l'aplicació (o recarregueu la pestanya). Navegueu entre les lliçons, proveu un simulador, responeu un exercici i finalitzeu una autoavaluació.
4. Deseu una nota, recarregueu i verifiqueu l'historial i el quadern. Exporteu el CSV.
5. Torneu a connectar-vos, comproveu actualitzacions i apliqueu-ne una si n'hi ha. Verifiqueu que el progrés es conserva.
6. Si una còpia es mostra incompleta, reconnecteu i utilitzeu el botó de reparació; si hi ha una versió nova, apliqueu-la primer.

No s'ha de confondre l'estat "disponible sense connexió" amb una garantia de conservació permanent: el navegador controla l'emmagatzematge. Si esborreu les dades del lloc, també s'elimina el progrés. El JSON és una còpia per arxivar o consultar (no hi ha importació). Les dades de diferents dispositius o perfils, i de vegades les de Safari i l'aplicació de pantalla d'inici, poden quedar separades.

## Resultats de la validació

Les comprovacions automàtiques de codi i estructura s'han executat en l'entorn de desenvolupament. Les proves de navegador i la instal·lació física s'han de considerar verificades només quan s'hagin executat amb èxit en el navegador o dispositiu corresponent; els binaris de Playwright no estan disponibles en l’entorn de desenvolupament local; GitHub Actions executa les proves. WebKit headless ha fallat amb la simulació offline del context i per això es talla la connexió al servidor de prova; la instal·lació i el mode avió de Safari en dispositius físics continuen sent una comprovació diferenciada.
