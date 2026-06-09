# Regnkoll

Regnkoll är ett enkelt webgränssnitt som visar och automatiskt uppdaterar data från **SMHI:s öppna regnradar** utan externa runtime-beroenden.

## Mål

- visa senaste nationella regnradar från SMHI
- låta användaren välja vilket område som ska vara i fokus
- visa radarbilden ovanpå en enkel karta över Sverige
- uppdatera bilden automatiskt
- hålla lösningen liten, modern och lätt att underhålla

## Teknisk lösning

Appen använder den publika metadata-endpointen:

- `https://opendata-download-radar.smhi.se/api/version/latest/area/sweden/product/comp.json`

Därifrån hämtas metadata om senaste PNG-bilden. Klienten väljer den senaste PNG-filen, lägger till en cache-busting-paramater och renderar bilden i en `<canvas>`. Under radarn renderas samtidigt en lokal Sverigekarta i canvas så att nederbörd syns i relation till land och hav.

Områdesval i gränssnittet följer SMHI:s nuvarande area-nycklar så långt det går i browsern:

- `sweden`
- `angelholm`
- `atvidaberg`
- `balsta`
- `hemse`
- `hudiksvall`
- `karlskrona`
- `kiruna`
- `leksand`
- `lulea`
- `ornskoldsvik`
- `ostersund`
- `vara`

Eftersom den browser-vänliga PNG-källan är Sveriges composite-radar implementeras dessa som fokuserade beskärningar av nationella bilden.

## Kartdata

- kustlinjen bygger på en lokalt inbäddad, förenklad Sverigekontur härledd från **Natural Earth**-baserad country-geometry
- stadspunkter för SMHI-områdena är bundlade som lokala koordinater och projiceras till samma kartyta
- ingen extern karttjänst eller runtime-fetch används för bakgrundskartan

## Arkitektur

```txt
src/
  app/
    radarApp.ts          # Komposition av UI, polling och dataflöde
    refreshScheduler.ts  # Återanvändbar och DOM-oberoende pollinglogik
  smhi/
    radarClient.ts       # Hämtar och tolkar SMHI:s radar-metadata
  ui/
    appView.ts           # DOM-rendering och användarinteraktion
    radarCanvas.ts       # Canvas-rendering och beskärning av radarbilden
    swedenBasemap.ts     # Datadriven canvas-ritning av kustlinje och ortmarkörer
    swedenBasemapData.ts # Förenklad Sverigekontur och ortpositioner
  config.ts              # Appkonfiguration och områdesdefinitioner
  main.ts                # Bootstrap
```

Den här uppdelningen håller nätverkslogik, appflöde och presentation separerade enligt SOLID- och clean code-principer.

## Kom igång

### 1. Installera

```bash
npm install
```

### 2. Bygg TypeScript

```bash
npm run build
```

### 3. Starta lokal server

```bash
npm run serve
```

Öppna sedan <http://localhost:4173>.

## Utvecklingsläge

Kör TypeScript i watch-läge i ett terminalfönster:

```bash
npm run dev
```

Och den lokala servern i ett annat:

```bash
npm run serve
```

## Tester

```bash
npm test
```

## Begränsningar

- SMHI:s browser-vänliga PNG finns för Sveriges composite-radar. Områdesvalen i UI:t är därför fokuserade beskärningar av den nationella bilden.
- Vissa lokala radarområden i SMHI:s API publiceras bara som H5-data, vilket den här klienten inte använder.
- Uppdateringsintervallet är satt till 60 sekunder för att ge ett snabbt men enkelt UI utan onödigt täta anrop.
