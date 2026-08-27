import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [
    'protokollnummer',
    'eichdatum',
    'einsatz',
    'kunde',
    'eichprueferinnen',
    'waagen_bezeichnung',
    'waagen_typ',
    'waagen_hersteller_protokoll',
    'seriennummer',
    'nennlast',
    'eichklasse',
    'pruefgewichte',
    'eichergebnis',
    'maengel_bemerkungen',
    'naechste_eichung_faellig',
  ],
  defaults: {
    'eichdatum': { kind: 'today' },
    'nennlast': { kind: 'literal', value: 50000 },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
