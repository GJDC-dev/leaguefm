# Gedeelde counter

Een website met een counter die je omhoog en omlaag kunt zetten. Iedereen die de site open
heeft ziet dezelfde waarde, en een wijziging is direct bij iedereen zichtbaar.

React (Vite) · Node + Express · socket.io · TypeScript

## Starten

Vereist Node 22.12 of hoger.

```bash
npm install
npm run dev
```

Open <http://localhost:5173> in twee vensters. De API draait op poort 3001.

| Commando            | Doet                                       |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Server en website met automatisch herladen |
| `npm test`          | Tests van de server                        |
| `npm run lint`      | ESLint en Prettier-controle                |
| `npm run typecheck` | TypeScript-controle                        |
| `npm run build`     | Productiebuild                             |
| `npm start`         | Gebouwde server starten                    |

De website komt na `npm run build` in `apps/web/dist` en kan op elke statische host staan.

## Instellingen

| Variabele         | Waar                   | Standaard                                     |
| ----------------- | ---------------------- | --------------------------------------------- |
| `PORT`            | server                 | `3001`                                        |
| `ALLOWED_ORIGINS` | server                 | `http://localhost:5173,http://127.0.0.1:5173` |
| `DATA_FILE`       | server                 | `data/counter.json` (binnen `apps/server`)    |
| `VITE_SERVER_URL` | website (bij de build) | zelfde hostnaam als de website, poort 3001    |

## Opbouw

```
apps/server/src/index.ts    Start de server en leest de instellingen
apps/server/src/server.ts   API en socket.io
apps/server/src/store.ts    Opslag van de waarde
apps/web/src/Counter.tsx    De counter op het scherm
```

Berichten via socket.io: de website stuurt `increment` of `decrement`, de server stuurt
`value` naar iedereen.

## Keuzes

- **De server is de baas over de waarde.** De website stuurt alleen "omhoog" of "omlaag",
  nooit een getal. Daardoor gaan gelijktijdige klikken niet verloren.
- **De waarde blijft bewaard** na een herstart, in een JSON-bestand.
- **Opslag in een eigen bestand**, zodat een database het later kan vervangen.
- **Zonder verbinding staan de knoppen uit**, zodat klikken niet later alsnog worden
  uitgevoerd.
- **Alleen bekende websites mogen verbinden.**
- **Zo eenvoudig mogelijk.** Er is geen gedeeld pakket voor de berichtnamen; wijzig je er
  een, pas hem dan in zowel `server.ts` als `Counter.tsx` aan.

## Aannames

- De counter mag negatief worden.
- Er is één counter voor iedereen en inloggen is niet nodig.

## Nog te doen bij uitbreiding

- **Meerdere counters:** een id meegeven aan de events en de opslag, en per counter een
  socket.io-room gebruiken.
- **Meerdere servers:** opslag in Redis of een database, de
  [Redis-adapter](https://socket.io/docs/v4/redis-adapter/) voor de broadcasts, en een
  versienummer bij de waarde zodat een client geen oudere stand toont.
- **Openbaar online:** HTTPS, een limiet op het aantal klikken per gebruiker en eventueel
  inloggen. De controle op herkomst houdt scripts buiten de browser niet tegen.

### AI Gebruik

Delen van deze documentatie en van de comments in de code kunnen met behulp van kunstmatige intelligentie (AI) zijn gemaakt. Al deze onderdelen zijn beoordeeld.