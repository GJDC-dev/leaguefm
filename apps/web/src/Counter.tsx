/**
 * De counter op het scherm.
 *
 * Deze component houdt zelf geen telling bij. Hij toont de waarde die de
 * server stuurt, en vraagt de server om die aan te passen.
 */
import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

// Adres van de server. Standaard: dezelfde computer als de website, poort 3001.
const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ?? `${location.protocol}//${location.hostname}:3001`;

export function Counter() {
  // De waarde van de counter. `null` betekent: nog niets ontvangen.
  const [value, setValue] = useState<number | null>(null);
  // Zijn we op dit moment verbonden met de server?
  const [connected, setConnected] = useState(false);
  // De verbinding bewaren we in een ref, zodat de knoppen hem kunnen gebruiken.
  const socketRef = useRef<Socket | null>(null);

  // Wordt uitgevoerd als de component op het scherm komt.
  useEffect(() => {
    // Maak verbinding. Valt die weg, dan verbindt socket.io zelf opnieuw.
    const socket = io(SERVER_URL);
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    // De server stuurt een nieuwe waarde: toon die op het scherm.
    socket.on('value', (newValue: number) => setValue(newValue));

    // Verbreek de verbinding als de component van het scherm verdwijnt.
    return () => {
      socket.disconnect();
    };
  }, []); // [] = maar één keer uitvoeren

  // Zonder verbinding zetten we de knoppen uit. Anders bewaart socket.io de
  // klikken en verstuurt het ze later alsnog.
  const disabled = !connected || value === null;

  return (
    <main>
      <h1>Counter</h1>
      <button
        type="button"
        onClick={() => socketRef.current?.emit('decrement')}
        disabled={disabled}
        aria-label="Verlagen"
      >
        −
      </button>
      {/* Toon "…" zolang we nog geen waarde hebben. */} <output>{value ?? '…'}</output>{' '}
      <button
        type="button"
        onClick={() => socketRef.current?.emit('increment')}
        disabled={disabled}
        aria-label="Verhogen"
      >
        +
      </button>
      {!connected && <p>Geen verbinding met de server, bezig met verbinden…</p>}
    </main>
  );
}
