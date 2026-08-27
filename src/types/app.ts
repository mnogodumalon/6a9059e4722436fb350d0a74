import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Kundenverwaltung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    firmenname?: string;
    ansprechpartner_vorname?: string;
    ansprechpartner_nachname?: string;
    telefon?: string;
    email?: string;
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    bundesland?: LookupValue;
    standort?: GeoLocation; // { lat, long, info }
    notizen?: string;
  };
}

export interface Mitarbeiterverwaltung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    mitarbeiter_vorname?: string;
    mitarbeiter_nachname?: string;
    personalnummer?: string;
    telefon_mitarbeiter?: string;
    email_mitarbeiter?: string;
    rolle?: LookupValue[];
    fuehrerscheinklasse?: LookupValue[];
    max_wochenstunden?: number;
    notizen_mitarbeiter?: string;
  };
}

export interface Fahrzeugverwaltung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    bezeichnung?: string;
    kennzeichen?: string;
    fahrzeugtyp?: LookupValue;
    hersteller?: string;
    modell?: string;
    ausstattung?: string;
    max_nutzlast?: number;
    zulassungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    naechste_hauptuntersuchung?: string; // Format: YYYY-MM-DD oder ISO String
    naechste_fahrzeugeichung?: string; // Format: YYYY-MM-DD oder ISO String
    notizen_fahrzeug?: string;
  };
}

export interface Terminwunsch {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    kunde_firmenname?: string;
    kunde_vorname?: string;
    kunde_nachname?: string;
    kunde_telefon?: string;
    kunde_email?: string;
    einsatzort_strasse?: string;
    einsatzort_hausnummer?: string;
    einsatzort_plz?: string;
    einsatzort_ort?: string;
    einsatzort_geo?: GeoLocation; // { lat, long, info }
    waagenart?: LookupValue;
    anzahl_waagen?: number;
    waagen_hersteller?: string;
    letzte_eichung?: string; // Format: YYYY-MM-DD oder ISO String
    wunschdatum?: string; // Format: YYYY-MM-DD oder ISO String
    alternativdatum?: string; // Format: YYYY-MM-DD oder ISO String
    besonderheiten?: string;
    datenschutz_zustimmung?: boolean;
  };
}

export interface Einsatzplanung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    einsatztitel?: string;
    einsatz_start?: string; // Format: YYYY-MM-DD oder ISO String
    einsatz_ende?: string; // Format: YYYY-MM-DD oder ISO String
    status?: LookupValue;
    terminwunsch?: RecordUrl; // applookup -> URL zu 'Terminwunsch' Record
    ort_strasse?: string;
    ort_hausnummer?: string;
    ort_plz?: string;
    ort_ort?: string;
    ort_geo?: GeoLocation; // { lat, long, info }
    routen_position?: number;
    geschaetzte_fahrtzeit?: number;
    geschaetzte_einsatzdauer?: number;
    mitarbeiter?: RecordUrl[];
    fahrzeug?: RecordUrl; // applookup -> URL zu 'Fahrzeugverwaltung' Record
    arbeitszeit_konform?: boolean;
    gesamtarbeitszeit_minuten?: number;
    interne_notizen?: string;
  };
}

export interface Eichprotokoll {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    protokollnummer?: string;
    eichdatum?: string; // Format: YYYY-MM-DD oder ISO String
    einsatz?: RecordUrl; // applookup -> URL zu 'Einsatzplanung' Record
    kunde?: RecordUrl; // applookup -> URL zu 'Kundenverwaltung' Record
    eichprueferinnen?: RecordUrl[];
    waagen_bezeichnung?: string;
    waagen_typ?: LookupValue;
    waagen_hersteller_protokoll?: string;
    seriennummer?: string;
    nennlast?: number;
    eichklasse?: LookupValue;
    pruefgewichte?: string;
    eichergebnis?: LookupValue;
    maengel_bemerkungen?: string;
    naechste_eichung_faellig?: string; // Format: YYYY-MM-DD oder ISO String
    unterschrift_eichprueefer?: string;
    firmenstempel?: string;
    weitere_dokumente?: string;
  };
}

export const APP_IDS = {
  KUNDENVERWALTUNG: '6a9059ae211238648ad1881f',
  MITARBEITERVERWALTUNG: '6a9059b32dbd1108305aa131',
  FAHRZEUGVERWALTUNG: '6a9059b41a6ca48bda5eb1b2',
  TERMINWUNSCH: '6a9059b583fa179da7d767e6',
  EINSATZPLANUNG: '6a9059b6dcf4d7d1dde28242',
  EICHPROTOKOLL: '6a9059b62840d5b79837eb0a',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'kundenverwaltung': {
    bundesland: [{ key: "baden_wuerttemberg", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "baden_wuerttemberg") ?? "Baden-Württemberg"; } }, { key: "bayern", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "bayern") ?? "Bayern"; } }, { key: "berlin", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "berlin") ?? "Berlin"; } }, { key: "brandenburg", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "brandenburg") ?? "Brandenburg"; } }, { key: "bremen", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "bremen") ?? "Bremen"; } }, { key: "hamburg", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "hamburg") ?? "Hamburg"; } }, { key: "hessen", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "hessen") ?? "Hessen"; } }, { key: "mecklenburg_vorpommern", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "mecklenburg_vorpommern") ?? "Mecklenburg-Vorpommern"; } }, { key: "niedersachsen", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "niedersachsen") ?? "Niedersachsen"; } }, { key: "nordrhein_westfalen", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "nordrhein_westfalen") ?? "Nordrhein-Westfalen"; } }, { key: "rheinland_pfalz", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "rheinland_pfalz") ?? "Rheinland-Pfalz"; } }, { key: "saarland", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "saarland") ?? "Saarland"; } }, { key: "sachsen", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "sachsen") ?? "Sachsen"; } }, { key: "sachsen_anhalt", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "sachsen_anhalt") ?? "Sachsen-Anhalt"; } }, { key: "schleswig_holstein", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "schleswig_holstein") ?? "Schleswig-Holstein"; } }, { key: "thueringen", get label() { return lookupLabel('kundenverwaltung', 'bundesland', "thueringen") ?? "Thüringen"; } }],
  },
  'mitarbeiterverwaltung': {
    rolle: [{ key: "eichprueefer", get label() { return lookupLabel('mitarbeiterverwaltung', 'rolle', "eichprueefer") ?? "Eichprüfer"; } }, { key: "fahrer", get label() { return lookupLabel('mitarbeiterverwaltung', 'rolle', "fahrer") ?? "Fahrer"; } }, { key: "disponent", get label() { return lookupLabel('mitarbeiterverwaltung', 'rolle', "disponent") ?? "Disponent"; } }],
    fuehrerscheinklasse: [{ key: "klasse_b", get label() { return lookupLabel('mitarbeiterverwaltung', 'fuehrerscheinklasse', "klasse_b") ?? "B"; } }, { key: "klasse_be", get label() { return lookupLabel('mitarbeiterverwaltung', 'fuehrerscheinklasse', "klasse_be") ?? "BE"; } }, { key: "klasse_c", get label() { return lookupLabel('mitarbeiterverwaltung', 'fuehrerscheinklasse', "klasse_c") ?? "C"; } }, { key: "klasse_ce", get label() { return lookupLabel('mitarbeiterverwaltung', 'fuehrerscheinklasse', "klasse_ce") ?? "CE"; } }, { key: "klasse_c1", get label() { return lookupLabel('mitarbeiterverwaltung', 'fuehrerscheinklasse', "klasse_c1") ?? "C1"; } }, { key: "klasse_c1e", get label() { return lookupLabel('mitarbeiterverwaltung', 'fuehrerscheinklasse', "klasse_c1e") ?? "C1E"; } }],
  },
  'fahrzeugverwaltung': {
    fahrzeugtyp: [{ key: "eichfahrzeug", get label() { return lookupLabel('fahrzeugverwaltung', 'fahrzeugtyp', "eichfahrzeug") ?? "Eichfahrzeug"; } }, { key: "anhaenger", get label() { return lookupLabel('fahrzeugverwaltung', 'fahrzeugtyp', "anhaenger") ?? "Anhänger"; } }, { key: "eichfahrzeug_mit_anhaenger", get label() { return lookupLabel('fahrzeugverwaltung', 'fahrzeugtyp', "eichfahrzeug_mit_anhaenger") ?? "Eichfahrzeug mit Anhänger"; } }],
  },
  'terminwunsch': {
    waagenart: [{ key: "fahrzeugwaage_boden", get label() { return lookupLabel('terminwunsch', 'waagenart', "fahrzeugwaage_boden") ?? "Fahrzeugwaage (Bodenwaage)"; } }, { key: "fahrzeugwaage_bruecke", get label() { return lookupLabel('terminwunsch', 'waagenart', "fahrzeugwaage_bruecke") ?? "Fahrzeugwaage (Brückenwaage)"; } }, { key: "achslastwaage", get label() { return lookupLabel('terminwunsch', 'waagenart', "achslastwaage") ?? "Achslastwaage"; } }, { key: "sonstige_fahrzeugwaage", get label() { return lookupLabel('terminwunsch', 'waagenart', "sonstige_fahrzeugwaage") ?? "Sonstige Fahrzeugwaage"; } }],
  },
  'einsatzplanung': {
    status: [{ key: "anfrage_eingegangen", get label() { return lookupLabel('einsatzplanung', 'status', "anfrage_eingegangen") ?? "Anfrage eingegangen"; } }, { key: "geplant", get label() { return lookupLabel('einsatzplanung', 'status', "geplant") ?? "Geplant"; } }, { key: "bestaetigt", get label() { return lookupLabel('einsatzplanung', 'status', "bestaetigt") ?? "Bestätigt"; } }, { key: "in_durchfuehrung", get label() { return lookupLabel('einsatzplanung', 'status', "in_durchfuehrung") ?? "In Durchführung"; } }, { key: "abgeschlossen", get label() { return lookupLabel('einsatzplanung', 'status', "abgeschlossen") ?? "Abgeschlossen"; } }, { key: "abgesagt", get label() { return lookupLabel('einsatzplanung', 'status', "abgesagt") ?? "Abgesagt"; } }],
  },
  'eichprotokoll': {
    waagen_typ: [{ key: "fahrzeugwaage_boden_p", get label() { return lookupLabel('eichprotokoll', 'waagen_typ', "fahrzeugwaage_boden_p") ?? "Fahrzeugwaage (Bodenwaage)"; } }, { key: "fahrzeugwaage_bruecke_p", get label() { return lookupLabel('eichprotokoll', 'waagen_typ', "fahrzeugwaage_bruecke_p") ?? "Fahrzeugwaage (Brückenwaage)"; } }, { key: "achslastwaage_p", get label() { return lookupLabel('eichprotokoll', 'waagen_typ', "achslastwaage_p") ?? "Achslastwaage"; } }, { key: "sonstige_fahrzeugwaage_p", get label() { return lookupLabel('eichprotokoll', 'waagen_typ', "sonstige_fahrzeugwaage_p") ?? "Sonstige Fahrzeugwaage"; } }],
    eichklasse: [{ key: "klasse_i", get label() { return lookupLabel('eichprotokoll', 'eichklasse', "klasse_i") ?? "Klasse I (Feinwaage)"; } }, { key: "klasse_ii", get label() { return lookupLabel('eichprotokoll', 'eichklasse', "klasse_ii") ?? "Klasse II (Präzisionswaage)"; } }, { key: "klasse_iii", get label() { return lookupLabel('eichprotokoll', 'eichklasse', "klasse_iii") ?? "Klasse III (Handelswaage)"; } }, { key: "klasse_iiii", get label() { return lookupLabel('eichprotokoll', 'eichklasse', "klasse_iiii") ?? "Klasse IIII (Grobwaage)"; } }],
    eichergebnis: [{ key: "bestanden", get label() { return lookupLabel('eichprotokoll', 'eichergebnis', "bestanden") ?? "Bestanden – Eichung erfolgreich"; } }, { key: "nicht_bestanden", get label() { return lookupLabel('eichprotokoll', 'eichergebnis', "nicht_bestanden") ?? "Nicht bestanden – Mängel festgestellt"; } }, { key: "bedingt_bestanden", get label() { return lookupLabel('eichprotokoll', 'eichergebnis', "bedingt_bestanden") ?? "Bedingt bestanden – Nachprüfung erforderlich"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'kundenverwaltung': {
    'firmenname': 'string/text',
    'ansprechpartner_vorname': 'string/text',
    'ansprechpartner_nachname': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'bundesland': 'lookup/select',
    'standort': 'geo',
    'notizen': 'string/textarea',
  },
  'mitarbeiterverwaltung': {
    'mitarbeiter_vorname': 'string/text',
    'mitarbeiter_nachname': 'string/text',
    'personalnummer': 'string/text',
    'telefon_mitarbeiter': 'string/tel',
    'email_mitarbeiter': 'string/email',
    'rolle': 'multiplelookup/checkbox',
    'fuehrerscheinklasse': 'multiplelookup/checkbox',
    'max_wochenstunden': 'number',
    'notizen_mitarbeiter': 'string/textarea',
  },
  'fahrzeugverwaltung': {
    'bezeichnung': 'string/text',
    'kennzeichen': 'string/text',
    'fahrzeugtyp': 'lookup/radio',
    'hersteller': 'string/text',
    'modell': 'string/text',
    'ausstattung': 'string/textarea',
    'max_nutzlast': 'number',
    'zulassungsdatum': 'date/date',
    'naechste_hauptuntersuchung': 'date/date',
    'naechste_fahrzeugeichung': 'date/date',
    'notizen_fahrzeug': 'string/textarea',
  },
  'terminwunsch': {
    'kunde_firmenname': 'string/text',
    'kunde_vorname': 'string/text',
    'kunde_nachname': 'string/text',
    'kunde_telefon': 'string/tel',
    'kunde_email': 'string/email',
    'einsatzort_strasse': 'string/text',
    'einsatzort_hausnummer': 'string/text',
    'einsatzort_plz': 'string/text',
    'einsatzort_ort': 'string/text',
    'einsatzort_geo': 'geo',
    'waagenart': 'lookup/select',
    'anzahl_waagen': 'number',
    'waagen_hersteller': 'string/text',
    'letzte_eichung': 'date/date',
    'wunschdatum': 'date/datetimeminute',
    'alternativdatum': 'date/datetimeminute',
    'besonderheiten': 'string/textarea',
    'datenschutz_zustimmung': 'bool',
  },
  'einsatzplanung': {
    'einsatztitel': 'string/text',
    'einsatz_start': 'date/datetimeminute',
    'einsatz_ende': 'date/datetimeminute',
    'status': 'lookup/select',
    'terminwunsch': 'applookup/select',
    'ort_strasse': 'string/text',
    'ort_hausnummer': 'string/text',
    'ort_plz': 'string/text',
    'ort_ort': 'string/text',
    'ort_geo': 'geo',
    'routen_position': 'number',
    'geschaetzte_fahrtzeit': 'number',
    'geschaetzte_einsatzdauer': 'number',
    'mitarbeiter': 'multipleapplookup/select',
    'fahrzeug': 'applookup/select',
    'arbeitszeit_konform': 'bool',
    'gesamtarbeitszeit_minuten': 'number',
    'interne_notizen': 'string/textarea',
  },
  'eichprotokoll': {
    'protokollnummer': 'string/text',
    'eichdatum': 'date/date',
    'einsatz': 'applookup/select',
    'kunde': 'applookup/select',
    'eichprueferinnen': 'multipleapplookup/select',
    'waagen_bezeichnung': 'string/text',
    'waagen_typ': 'lookup/select',
    'waagen_hersteller_protokoll': 'string/text',
    'seriennummer': 'string/text',
    'nennlast': 'number',
    'eichklasse': 'lookup/select',
    'pruefgewichte': 'string/text',
    'eichergebnis': 'lookup/radio',
    'maengel_bemerkungen': 'string/textarea',
    'naechste_eichung_faellig': 'date/date',
    'unterschrift_eichprueefer': 'file',
    'firmenstempel': 'file',
    'weitere_dokumente': 'file',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateKundenverwaltung = StripLookup<Kundenverwaltung['fields']>;
export type CreateMitarbeiterverwaltung = StripLookup<Mitarbeiterverwaltung['fields']>;
export type CreateFahrzeugverwaltung = StripLookup<Fahrzeugverwaltung['fields']>;
export type CreateTerminwunsch = StripLookup<Terminwunsch['fields']>;
export type CreateEinsatzplanung = StripLookup<Einsatzplanung['fields']>;
export type CreateEichprotokoll = StripLookup<Eichprotokoll['fields']>;