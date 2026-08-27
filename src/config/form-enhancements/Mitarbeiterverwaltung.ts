import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [
    'mitarbeiter_vorname',
    'mitarbeiter_nachname',
    'personalnummer',
    'telefon_mitarbeiter',
    'email_mitarbeiter',
    'rolle',
    'fuehrerscheinklasse',
    'max_wochenstunden',
    'notizen_mitarbeiter',
  ],
  defaults: {
    'max_wochenstunden': { kind: 'literal', value: 40 },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
