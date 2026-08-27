import type { Eichprotokoll, Einsatzplanung } from './app';

export type EnrichedEinsatzplanung = Einsatzplanung & {
  terminwunschName: string;
  mitarbeiterName: string;
  fahrzeugName: string;
};

export type EnrichedEichprotokoll = Eichprotokoll & {
  einsatzName: string;
  kundeName: string;
  eichprueferinnenName: string;
};
