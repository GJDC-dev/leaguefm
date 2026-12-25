/**
 * De opslag van de counter.
 *
 * De waarde staat in het geheugen (snel uitlezen) en in een bestand (zodat hij
 * bewaard blijft als de server herstart). Wil je later een database gebruiken,
 * dan hoef je alleen dit bestand aan te passen.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export function createStore(file: string) {
  // Zorg dat de map bestaat waar het bestand in komt.
  mkdirSync(dirname(file), { recursive: true });

  // Lees de vorige waarde. Bestaat het bestand nog niet, dan beginnen we op 0.
  let value: number = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).value : 0;

  // Is het bestand kapot, stop dan met een foutmelding. Zo wordt de counter
  // niet ongemerkt teruggezet.
  if (!Number.isInteger(value)) {
    throw new Error(`Ongeldig counterbestand: ${file}`);
  }

  return {
    /** Geeft de huidige waarde. */
    get() {
      return value;
    },

    /** Telt `amount` (1 of -1) bij de waarde op en geeft de nieuwe waarde. */
    add(amount: number) {
      const newValue = value + amount;

      // Eerst naar een tijdelijk bestand schrijven en dat daarna hernoemen.
      // Crasht de server tijdens het schrijven, dan blijft het oude bestand heel.
      writeFileSync(`${file}.tmp`, JSON.stringify({ value: newValue }));
      renameSync(`${file}.tmp`, file);

      // Pas als het opslaan gelukt is, nemen we de nieuwe waarde over.
      value = newValue;
      return value;
    },
  };
}

// Het type van de opslag, zodat andere bestanden het kunnen gebruiken.
export type Store = ReturnType<typeof createStore>;
