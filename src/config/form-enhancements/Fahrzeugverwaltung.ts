import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [
    'bezeichnung',
    'kennzeichen',
    'fahrzeugtyp',
    'hersteller',
    'modell',
    'max_nutzlast',
    'zulassungsdatum',
    'naechste_hauptuntersuchung',
    'naechste_fahrzeugeichung',
    'ausstattung',
    'notizen_fahrzeug',
  ],
  defaults: {
    'zulassungsdatum': { kind: 'today' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
