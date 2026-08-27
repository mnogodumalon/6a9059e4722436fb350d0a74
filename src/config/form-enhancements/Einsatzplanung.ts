import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [
    'einsatztitel',
    'einsatz_start',
    'einsatz_ende',
    'status',
    'terminwunsch',
    { row: ['ort_strasse', 'ort_hausnummer'], cols: '2fr 1fr' },
    { row: ['ort_plz', 'ort_ort'], cols: '1fr 2fr' },
    'routen_position',
    'geschaetzte_fahrtzeit',
    'geschaetzte_einsatzdauer',
    'mitarbeiter',
    'fahrzeug',
    'arbeitszeit_konform',
    'gesamtarbeitszeit_minuten',
    'interne_notizen',
  ],
  defaults: {
    'einsatz_start': { kind: 'today', withTime: true },
    'einsatz_ende': { kind: 'todayOffset', days: 1, withTime: true },
    'status': { kind: 'lookup', key: 'geplant', label: 'Geplant' },
    'routen_position': { kind: 'literal', value: 1 },
  },
  computed: {
    '_einsatz_dauer_stunden': { kind: 'dateDiff', from: 'einsatz_start', to: 'einsatz_ende', unit: 'hours' },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
