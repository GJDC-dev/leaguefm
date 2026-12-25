/**
 * De server: een kleine API (Express) plus de live verbinding (socket.io).
 *
 * Berichten via socket.io:
 *   website -> server : 'increment' en 'decrement'  (omhoog / omlaag)
 *   server  -> website: 'value'                     (de nieuwe waarde)
 */
import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';
import type { Store } from './store.js';

export function createCounterServer(store: Store, allowedOrigins: string[]) {
  // --- Gewone API ---
  const app = express();

  // Hiermee kun je de huidige waarde ook zonder socket opvragen.
  app.get('/api/counter', (_request, response) => {
    response.json({ value: store.get() });
  });

  // socket.io en Express delen dezelfde HTTP-server (en dus dezelfde poort).
  const httpServer = createServer(app);

  // --- Live verbinding ---
  const io = new Server(httpServer, {
    // Alleen onze eigen website mag verbinden. `cors` geldt niet voor
    // WebSockets, daarom controleren we de herkomst ook zelf in `allowRequest`.
    cors: { origin: allowedOrigins },
    allowRequest: (request, callback) => {
      const origin = request.headers.origin;
      // Zonder origin is het geen browser (bijvoorbeeld een test).
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  });

  // Dit wordt uitgevoerd voor elke bezoeker die verbinding maakt.
  io.on('connection', (socket) => {
    // Stuur de nieuwe bezoeker meteen de huidige waarde.
    socket.emit('value', store.get());

    // De website stuurt nooit een getal, alleen "omhoog" of "omlaag".
    // Daardoor gaan klikken niet verloren als mensen tegelijk klikken.
    socket.on('increment', () => change(1));
    socket.on('decrement', () => change(-1));
  });

  // Past de counter aan en vertelt het aan alle bezoekers.
  function change(amount: number) {
    try {
      const newValue = store.add(amount);
      // `io.emit` stuurt naar iedereen, `socket.emit` alleen naar één bezoeker.
      io.emit('value', newValue);
    } catch (error) {
      // Bijvoorbeeld een volle schijf. De server blijft gewoon draaien.
      console.error('Opslaan van de counter is mislukt', error);
    }
  }

  return { httpServer, io };
}
