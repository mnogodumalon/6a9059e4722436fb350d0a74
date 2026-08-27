/**
 * Occupancy semantics — DECIDED BY THE BUILD AGENT, never by a heuristic.
 *
 * The Phase-2 orchestrator writes its decision to `.intents-staging/occupancy.json`
 * (stay pair, booked resource, statuses that do not occupy); the integration
 * step validates it against the app metadata and renders it into the block
 * below. Scaffold updates keep the block. Do not edit outside the markers.
 *
 * Both doors read this and nothing else: `occupancyFor` (internal flows AND
 * public pages) and the owner service (the public grant's occupancy read).
 * No rule for an entity = no availability calendar, no occupancy claim —
 * a plain date field pair is shown instead.
 *
 * Facts from the metadata — candidates, NOT decisions:
 *   - kundenverwaltung: lookups bundesland[baden_wuerttemberg|bayern|berlin|brandenburg|bremen|hamburg|hessen|mecklenburg_vorpommern|niedersachsen|nordrhein_westfalen|rheinland_pfalz|saarland|sachsen|sachsen_anhalt|schleswig_holstein|thueringen]
 *   - mitarbeiterverwaltung: no date pair, no references
 *   - fahrzeugverwaltung: lookups fahrzeugtyp[eichfahrzeug|anhaenger|eichfahrzeug_mit_anhaenger]
 *   - terminwunsch: lookups waagenart[fahrzeugwaage_boden|fahrzeugwaage_bruecke|achslastwaage|sonstige_fahrzeugwaage]
 *   - einsatzplanung: date pairs einsatz_start+einsatz_ende · applookups terminwunsch→terminwunsch, mitarbeiter→mitarbeiterverwaltung, fahrzeug→fahrzeugverwaltung · lookups status[anfrage_eingegangen|geplant|bestaetigt|in_durchfuehrung|abgeschlossen|abgesagt]
 *   - eichprotokoll: applookups einsatz→einsatzplanung, kunde→kundenverwaltung, eichprueferinnen→mitarbeiterverwaltung · lookups waagen_typ[fahrzeugwaage_boden_p|fahrzeugwaage_bruecke_p|achslastwaage_p|sonstige_fahrzeugwaage_p], eichklasse[klasse_i|klasse_ii|klasse_iii|klasse_iiii], eichergebnis[bestanden|nicht_bestanden|bedingt_bestanden]
 */
import type { EntityKey } from '@/lib/journey/rules';

export interface OccupancyRule {
  /** Arrival / departure fields (the departure day is exclusive). */
  from: string;
  to: string;
  /** applookup field naming the booked RESOURCE (room, vehicle, court).
   *  Omit when the entity itself is the one resource (a single holiday flat). */
  resource?: string;
  /** lookup field + the keys that mean "does NOT occupy" (cancelled, no-show). */
  statusField?: string;
  freeKeys?: string[];
}

export const OCCUPANCY: Partial<Record<EntityKey, OccupancyRule>> = {
  // <custom:occupancy>
  einsatzplanung: { from: 'einsatz_start', to: 'einsatz_ende', resource: 'fahrzeug', statusField: 'status', freeKeys: ['abgesagt'] },
  // </custom:occupancy>
};
