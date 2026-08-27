import type { EnrichedEichprotokoll, EnrichedEinsatzplanung } from '@/types/enriched';
import type { Eichprotokoll, Einsatzplanung, Fahrzeugverwaltung, Kundenverwaltung, Mitarbeiterverwaltung, Terminwunsch } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface EinsatzplanungMaps {
  terminwunschMap: Map<string, Terminwunsch>;
  mitarbeiterverwaltungMap: Map<string, Mitarbeiterverwaltung>;
  fahrzeugverwaltungMap: Map<string, Fahrzeugverwaltung>;
}

export function enrichEinsatzplanung(
  einsatzplanung: Einsatzplanung[],
  maps: EinsatzplanungMaps
): EnrichedEinsatzplanung[] {
  return einsatzplanung.map(r => ({
    ...r,
    terminwunschName: resolveDisplay(r.fields.terminwunsch, maps.terminwunschMap, 'kunde_firmenname'),
    mitarbeiterName: resolveDisplay(r.fields.mitarbeiter, maps.mitarbeiterverwaltungMap, 'mitarbeiter_vorname'),
    fahrzeugName: resolveDisplay(r.fields.fahrzeug, maps.fahrzeugverwaltungMap, 'bezeichnung'),
  }));
}

interface EichprotokollMaps {
  einsatzplanungMap: Map<string, Einsatzplanung>;
  kundenverwaltungMap: Map<string, Kundenverwaltung>;
  mitarbeiterverwaltungMap: Map<string, Mitarbeiterverwaltung>;
}

export function enrichEichprotokoll(
  eichprotokoll: Eichprotokoll[],
  maps: EichprotokollMaps
): EnrichedEichprotokoll[] {
  return eichprotokoll.map(r => ({
    ...r,
    einsatzName: resolveDisplay(r.fields.einsatz, maps.einsatzplanungMap, 'einsatztitel'),
    kundeName: resolveDisplay(r.fields.kunde, maps.kundenverwaltungMap, 'firmenname'),
    eichprueferinnenName: resolveDisplay(r.fields.eichprueferinnen, maps.mitarbeiterverwaltungMap, 'mitarbeiter_vorname'),
  }));
}
