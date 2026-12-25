/**
 * Tests van de server. Elke test start een echte server en verbindt er
 * een of meer "bezoekers" mee, net zoals de website dat doet.
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { io as connectSocket, type Socket } from 'socket.io-client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createCounterServer } from '../src/server.js';
import { createStore } from '../src/store.js';

let folder: string; // tijdelijke map voor deze test
let dataFile: string; // het counterbestand in die map
let servers: ReturnType<typeof createCounterServer>[] = [];
let sockets: Socket[] = [];

// Vóór elke test: een lege tijdelijke map, zodat de counter op 0 begint.
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'counter-'));
  dataFile = join(folder, 'counter.json');
});

// Na elke test: alles netjes afsluiten en opruimen.
afterEach(async () => {
  sockets.forEach((socket) => socket.disconnect());
  await Promise.all(servers.map((server) => server.io.close()));
  sockets = [];
  servers = [];
  rmSync(folder, { recursive: true, force: true });
});

/** Start een server op een willekeurige vrije poort en geeft het adres terug. */
async function startServer() {
  const server = createCounterServer(createStore(dataFile), ['http://localhost:5173']);
  servers.push(server);
  await new Promise<void>((resolve) => server.httpServer.listen(0, resolve));
  const { port } = server.httpServer.address() as AddressInfo;
  return `http://localhost:${port}`;
}

/** Verbindt een bezoeker en houdt bij welke waarde die het laatst ontving. */
function connect(url: string) {
  const socket = connectSocket(url);
  sockets.push(socket);
  const visitor = { socket, value: undefined as number | undefined };
  socket.on('value', (value: number) => (visitor.value = value));
  return visitor;
}

/**
 * Wacht tot de bezoeker de verwachte waarde heeft ontvangen. We wachten ruim,
 * omdat opslaan op een trage machine (zoals in CI) even kan duren.
 */
function waitForValue(visitor: ReturnType<typeof connect>, expected: number) {
  return vi.waitFor(() => expect(visitor.value).toBe(expected), { timeout: 5000 });
}

test('een nieuwe bezoeker krijgt de huidige waarde', async () => {
  const url = await startServer();

  await waitForValue(connect(url), 0);
});

test('een wijziging komt bij alle bezoekers aan', async () => {
  const url = await startServer();
  const alice = connect(url);
  const bob = connect(url);
  await waitForValue(alice, 0);
  await waitForValue(bob, 0);

  alice.socket.emit('increment');
  await waitForValue(bob, 1);

  bob.socket.emit('decrement');
  await waitForValue(alice, 0);
});

test('tegelijk klikken: er gaat geen klik verloren', async () => {
  const url = await startServer();
  const alice = connect(url);
  const bob = connect(url);
  await waitForValue(alice, 0);
  await waitForValue(bob, 0);

  for (let i = 0; i < 20; i++) {
    alice.socket.emit('increment');
    bob.socket.emit('increment');
  }

  await waitForValue(alice, 40);
  await waitForValue(bob, 40);
});

test('de waarde blijft bewaard na een herstart', async () => {
  const first = connect(await startServer());
  await waitForValue(first, 0);
  first.socket.emit('increment');
  await waitForValue(first, 1);

  // Een tweede server met hetzelfde bestand is hetzelfde als een herstart.
  await waitForValue(connect(await startServer()), 1);
});

test('een onbekende website mag niet verbinden', async () => {
  const url = await startServer();
  const socket = connectSocket(url, {
    transports: ['websocket'],
    extraHeaders: { origin: 'https://onbekend.example' },
  });
  sockets.push(socket);

  await new Promise<void>((resolve) => socket.on('connect_error', () => resolve()));
});

test('de waarde is ook via de API op te vragen', async () => {
  const url = await startServer();

  const response = await fetch(`${url}/api/counter`);

  expect(await response.json()).toEqual({ value: 0 });
});

test('de server start niet met een kapot bestand', () => {
  writeFileSync(dataFile, '{"value":"abc"}');

  expect(() => createStore(dataFile)).toThrow('Ongeldig counterbestand');
});
