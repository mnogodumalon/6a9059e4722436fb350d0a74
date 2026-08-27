import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [
    'kunde_firmenname',
    'kunde_vorname',
    'kunde_nachname',
    'kunde_telefon',
    'kunde_email',
    { row: ['einsatzort_strasse', 'einsatzort_hausnummer'], cols: '2fr 1fr' },
    { row: ['einsatzort_plz', 'einsatzort_ort'], cols: '1fr 2fr' },
    'waagenart',
    'anzahl_waagen',
    'waagen_hersteller',
    'letzte_eichung',
    'wunschdatum',
    'alternativdatum',
    'datenschutz_zustimmung',
    'besonderheiten',
  ],
  defaults: {
    'wunschdatum': { kind: 'today', withTime: true },
    'alternativdatum': { kind: 'todayOffset', days: 3, withTime: true },
    'anzahl_waagen': { kind: 'literal', value: 1 },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
