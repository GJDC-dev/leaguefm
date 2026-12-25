/**
 * Startpunt van de server: leest de instellingen en start de server.
 * De instellingen komen uit omgevingsvariabelen, met een standaardwaarde.
 */
import { createCounterServer } from './server.js';
import { createStore } from './store.js';

// Op welke poort de server luistert.
const port = Number(process.env.PORT ?? 3001);

// Welke websites verbinding mogen maken (meerdere gescheiden met een komma).
const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173'
).split(',');

// In welk bestand de waarde wordt bewaard.
const dataFile = process.env.DATA_FILE ?? 'data/counter.json';

const { httpServer } = createCounterServer(createStore(dataFile), allowedOrigins);

httpServer.listen(port, () => {
  console.log(`Counter-server draait op poort ${port}`);
});
