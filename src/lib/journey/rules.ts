/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'kundenverwaltung' | 'mitarbeiterverwaltung' | 'fahrzeugverwaltung' | 'terminwunsch' | 'einsatzplanung' | 'eichprotokoll';

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it (`file` is upload-only, never via a journey). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "kundenverwaltung": {
    "key": "kundenverwaltung",
    "appId": "6a9059ae211238648ad1881f",
    "label": "Kundenverwaltung",
    "pascal": "Kundenverwaltung",
    "single": "KundenverwaltungEntry"
  },
  "mitarbeiterverwaltung": {
    "key": "mitarbeiterverwaltung",
    "appId": "6a9059b32dbd1108305aa131",
    "label": "Mitarbeiterverwaltung",
    "pascal": "Mitarbeiterverwaltung",
    "single": "MitarbeiterverwaltungEntry"
  },
  "fahrzeugverwaltung": {
    "key": "fahrzeugverwaltung",
    "appId": "6a9059b41a6ca48bda5eb1b2",
    "label": "Fahrzeugverwaltung",
    "pascal": "Fahrzeugverwaltung",
    "single": "FahrzeugverwaltungEntry"
  },
  "terminwunsch": {
    "key": "terminwunsch",
    "appId": "6a9059b583fa179da7d767e6",
    "label": "Terminwunsch",
    "pascal": "Terminwunsch",
    "single": "TerminwunschEntry"
  },
  "einsatzplanung": {
    "key": "einsatzplanung",
    "appId": "6a9059b6dcf4d7d1dde28242",
    "label": "Einsatzplanung",
    "pascal": "Einsatzplanung",
    "single": "EinsatzplanungEntry"
  },
  "eichprotokoll": {
    "key": "eichprotokoll",
    "appId": "6a9059b62840d5b79837eb0a",
    "label": "Eichprotokoll",
    "pascal": "Eichprotokoll",
    "single": "EichprotokollEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "kundenverwaltung": {
    "firmenname": {
      "key": "firmenname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Firmenname",
      "writable": true,
      "maxLength": 4000
    },
    "ansprechpartner_vorname": {
      "key": "ansprechpartner_vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname Ansprechpartner",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "ansprechpartner_nachname": {
      "key": "ansprechpartner_nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname Ansprechpartner",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "telefon": {
      "key": "telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "strasse": {
      "key": "strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "hausnummer": {
      "key": "hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "plz": {
      "key": "plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "ort": {
      "key": "ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "bundesland": {
      "key": "bundesland",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Bundesland",
      "writable": true,
      "options": [
        "baden_wuerttemberg",
        "bayern",
        "berlin",
        "brandenburg",
        "bremen",
        "hamburg",
        "hessen",
        "mecklenburg_vorpommern",
        "niedersachsen",
        "nordrhein_westfalen",
        "rheinland_pfalz",
        "saarland",
        "sachsen",
        "sachsen_anhalt",
        "schleswig_holstein",
        "thueringen"
      ]
    },
    "standort": {
      "key": "standort",
      "fulltype": "geo",
      "kind": "geo",
      "required": false,
      "label": "Standort (Kartenposition)",
      "writable": true
    },
    "notizen": {
      "key": "notizen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Notizen",
      "writable": true
    }
  },
  "mitarbeiterverwaltung": {
    "mitarbeiter_vorname": {
      "key": "mitarbeiter_vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "mitarbeiter_nachname": {
      "key": "mitarbeiter_nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "personalnummer": {
      "key": "personalnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Personalnummer",
      "writable": true,
      "maxLength": 4000
    },
    "telefon_mitarbeiter": {
      "key": "telefon_mitarbeiter",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "email_mitarbeiter": {
      "key": "email_mitarbeiter",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "rolle": {
      "key": "rolle",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": true,
      "label": "Rolle",
      "writable": true,
      "options": [
        "eichprueefer",
        "fahrer",
        "disponent"
      ]
    },
    "fuehrerscheinklasse": {
      "key": "fuehrerscheinklasse",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Führerscheinklasse",
      "writable": true,
      "options": [
        "klasse_b",
        "klasse_be",
        "klasse_c",
        "klasse_ce",
        "klasse_c1",
        "klasse_c1e"
      ]
    },
    "max_wochenstunden": {
      "key": "max_wochenstunden",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Maximale Wochenstunden",
      "writable": true
    },
    "notizen_mitarbeiter": {
      "key": "notizen_mitarbeiter",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Notizen",
      "writable": true
    }
  },
  "fahrzeugverwaltung": {
    "bezeichnung": {
      "key": "bezeichnung",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Bezeichnung",
      "writable": true,
      "maxLength": 4000
    },
    "kennzeichen": {
      "key": "kennzeichen",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Kennzeichen",
      "writable": true,
      "maxLength": 4000
    },
    "fahrzeugtyp": {
      "key": "fahrzeugtyp",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Fahrzeugtyp",
      "writable": true,
      "options": [
        "eichfahrzeug",
        "anhaenger",
        "eichfahrzeug_mit_anhaenger"
      ]
    },
    "hersteller": {
      "key": "hersteller",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hersteller / Marke",
      "writable": true,
      "maxLength": 4000
    },
    "modell": {
      "key": "modell",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Modell",
      "writable": true,
      "maxLength": 4000
    },
    "ausstattung": {
      "key": "ausstattung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Ausstattung / Besonderheiten",
      "writable": true
    },
    "max_nutzlast": {
      "key": "max_nutzlast",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Maximale Nutzlast (kg)",
      "writable": true
    },
    "zulassungsdatum": {
      "key": "zulassungsdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Zulassungsdatum",
      "writable": true
    },
    "naechste_hauptuntersuchung": {
      "key": "naechste_hauptuntersuchung",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Nächste Hauptuntersuchung",
      "writable": true
    },
    "naechste_fahrzeugeichung": {
      "key": "naechste_fahrzeugeichung",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Nächste Fahrzeugeichung",
      "writable": true
    },
    "notizen_fahrzeug": {
      "key": "notizen_fahrzeug",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Notizen",
      "writable": true
    }
  },
  "terminwunsch": {
    "kunde_firmenname": {
      "key": "kunde_firmenname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Firmenname",
      "writable": true,
      "maxLength": 4000
    },
    "kunde_vorname": {
      "key": "kunde_vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname Ansprechpartner",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "kunde_nachname": {
      "key": "kunde_nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname Ansprechpartner",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "kunde_telefon": {
      "key": "kunde_telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": true,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "kunde_email": {
      "key": "kunde_email",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "einsatzort_strasse": {
      "key": "einsatzort_strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "einsatzort_hausnummer": {
      "key": "einsatzort_hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "einsatzort_plz": {
      "key": "einsatzort_plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "einsatzort_ort": {
      "key": "einsatzort_ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "einsatzort_geo": {
      "key": "einsatzort_geo",
      "fulltype": "geo",
      "kind": "geo",
      "required": false,
      "label": "Standort auf der Karte (optional)",
      "writable": true
    },
    "waagenart": {
      "key": "waagenart",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Art der Waage",
      "writable": true,
      "options": [
        "fahrzeugwaage_boden",
        "fahrzeugwaage_bruecke",
        "achslastwaage",
        "sonstige_fahrzeugwaage"
      ]
    },
    "anzahl_waagen": {
      "key": "anzahl_waagen",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Anzahl der Waagen",
      "writable": true
    },
    "waagen_hersteller": {
      "key": "waagen_hersteller",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hersteller der Waage (falls bekannt)",
      "writable": true,
      "maxLength": 4000
    },
    "letzte_eichung": {
      "key": "letzte_eichung",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Datum der letzten Eichung (falls bekannt)",
      "writable": true
    },
    "wunschdatum": {
      "key": "wunschdatum",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": true,
      "label": "Wunschdatum und -uhrzeit",
      "writable": true
    },
    "alternativdatum": {
      "key": "alternativdatum",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Alternativtermin",
      "writable": true
    },
    "besonderheiten": {
      "key": "besonderheiten",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Besonderheiten / Hinweise",
      "writable": true
    },
    "datenschutz_zustimmung": {
      "key": "datenschutz_zustimmung",
      "fulltype": "bool",
      "kind": "bool",
      "required": true,
      "label": "Ich stimme der Datenschutzerklärung zu",
      "writable": true
    }
  },
  "einsatzplanung": {
    "einsatztitel": {
      "key": "einsatztitel",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Einsatzbezeichnung",
      "writable": true,
      "maxLength": 4000
    },
    "einsatz_start": {
      "key": "einsatz_start",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": true,
      "label": "Einsatzbeginn (Datum und Uhrzeit)",
      "writable": true
    },
    "einsatz_ende": {
      "key": "einsatz_ende",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": true,
      "label": "Einsatzende (Datum und Uhrzeit)",
      "writable": true
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "anfrage_eingegangen",
        "geplant",
        "bestaetigt",
        "in_durchfuehrung",
        "abgeschlossen",
        "abgesagt"
      ]
    },
    "terminwunsch": {
      "key": "terminwunsch",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Terminwunsch",
      "writable": true,
      "targetAppId": "6a9059b583fa179da7d767e6",
      "targetEntity": "terminwunsch"
    },
    "ort_strasse": {
      "key": "ort_strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "ort_hausnummer": {
      "key": "ort_hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "ort_plz": {
      "key": "ort_plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "ort_ort": {
      "key": "ort_ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "ort_geo": {
      "key": "ort_geo",
      "fulltype": "geo",
      "kind": "geo",
      "required": false,
      "label": "Standort auf der Karte",
      "writable": true
    },
    "routen_position": {
      "key": "routen_position",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Reihenfolge im Tagesplan (Routenposition)",
      "writable": true
    },
    "geschaetzte_fahrtzeit": {
      "key": "geschaetzte_fahrtzeit",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Geschätzte Fahrtzeit (Minuten)",
      "writable": true
    },
    "geschaetzte_einsatzdauer": {
      "key": "geschaetzte_einsatzdauer",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Geschätzte Einsatzdauer (Minuten)",
      "writable": true
    },
    "mitarbeiter": {
      "key": "mitarbeiter",
      "fulltype": "multipleapplookup/select",
      "kind": "multirecord",
      "required": true,
      "label": "Zugeordnete Mitarbeiter",
      "writable": true,
      "targetAppId": "6a9059b32dbd1108305aa131",
      "targetEntity": "mitarbeiterverwaltung"
    },
    "fahrzeug": {
      "key": "fahrzeug",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Zugeordnetes Fahrzeug",
      "writable": true,
      "targetAppId": "6a9059b41a6ca48bda5eb1b2",
      "targetEntity": "fahrzeugverwaltung"
    },
    "arbeitszeit_konform": {
      "key": "arbeitszeit_konform",
      "fulltype": "bool",
      "kind": "bool",
      "required": false,
      "label": "Arbeitszeiten sind ArbZG-konform geprüft",
      "writable": true
    },
    "gesamtarbeitszeit_minuten": {
      "key": "gesamtarbeitszeit_minuten",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Gesamtarbeitszeit (Minuten, inkl. Fahrt)",
      "writable": true,
      "format": "currency"
    },
    "interne_notizen": {
      "key": "interne_notizen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Interne Notizen",
      "writable": true
    }
  },
  "eichprotokoll": {
    "protokollnummer": {
      "key": "protokollnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Protokollnummer",
      "writable": true,
      "maxLength": 4000
    },
    "eichdatum": {
      "key": "eichdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Datum der Eichung",
      "writable": true
    },
    "einsatz": {
      "key": "einsatz",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Einsatz",
      "writable": true,
      "targetAppId": "6a9059b6dcf4d7d1dde28242",
      "targetEntity": "einsatzplanung"
    },
    "kunde": {
      "key": "kunde",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Kunde / Betrieb",
      "writable": true,
      "targetAppId": "6a9059ae211238648ad1881f",
      "targetEntity": "kundenverwaltung"
    },
    "eichprueferinnen": {
      "key": "eichprueferinnen",
      "fulltype": "multipleapplookup/select",
      "kind": "multirecord",
      "required": true,
      "label": "Eichprüfer",
      "writable": true,
      "targetAppId": "6a9059b32dbd1108305aa131",
      "targetEntity": "mitarbeiterverwaltung"
    },
    "waagen_bezeichnung": {
      "key": "waagen_bezeichnung",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Waagenbezeichnung",
      "writable": true,
      "maxLength": 4000
    },
    "waagen_typ": {
      "key": "waagen_typ",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Waagentyp",
      "writable": true,
      "options": [
        "fahrzeugwaage_boden_p",
        "fahrzeugwaage_bruecke_p",
        "achslastwaage_p",
        "sonstige_fahrzeugwaage_p"
      ]
    },
    "waagen_hersteller_protokoll": {
      "key": "waagen_hersteller_protokoll",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hersteller / Fabrikat",
      "writable": true,
      "maxLength": 4000
    },
    "seriennummer": {
      "key": "seriennummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Seriennummer",
      "writable": true,
      "maxLength": 4000
    },
    "nennlast": {
      "key": "nennlast",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Nennlast (kg)",
      "writable": true
    },
    "eichklasse": {
      "key": "eichklasse",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Eichklasse",
      "writable": true,
      "options": [
        "klasse_i",
        "klasse_ii",
        "klasse_iii",
        "klasse_iiii"
      ]
    },
    "pruefgewichte": {
      "key": "pruefgewichte",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Verwendete Prüfgewichte",
      "writable": true,
      "maxLength": 4000
    },
    "eichergebnis": {
      "key": "eichergebnis",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Ergebnis",
      "writable": true,
      "options": [
        "bestanden",
        "nicht_bestanden",
        "bedingt_bestanden"
      ]
    },
    "maengel_bemerkungen": {
      "key": "maengel_bemerkungen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Mängel / Bemerkungen",
      "writable": true
    },
    "naechste_eichung_faellig": {
      "key": "naechste_eichung_faellig",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Nächste Eichung fällig am",
      "writable": true
    },
    "unterschrift_eichprueefer": {
      "key": "unterschrift_eichprueefer",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Unterschrift Eichprüfer",
      "writable": false
    },
    "firmenstempel": {
      "key": "firmenstempel",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Firmenstempel",
      "writable": false
    },
    "weitere_dokumente": {
      "key": "weitere_dokumente",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Weitere Dokumente / Anhänge",
      "writable": false
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "kundenverwaltung": [],
  "mitarbeiterverwaltung": [],
  "fahrzeugverwaltung": [
    {
      "kind": "choice",
      "field": "fahrzeugtyp",
      "count": 3
    }
  ],
  "terminwunsch": [
    {
      "kind": "choice",
      "field": "waagenart",
      "count": 4
    }
  ],
  "einsatzplanung": [
    {
      "kind": "range",
      "from": "einsatz_start",
      "to": "einsatz_ende"
    },
    {
      "kind": "choice",
      "field": "status",
      "count": 6
    },
    {
      "kind": "record",
      "field": "terminwunsch",
      "targetEntity": "terminwunsch"
    },
    {
      "kind": "record",
      "field": "mitarbeiter",
      "targetEntity": "mitarbeiterverwaltung"
    },
    {
      "kind": "record",
      "field": "fahrzeug",
      "targetEntity": "fahrzeugverwaltung"
    }
  ],
  "eichprotokoll": [
    {
      "kind": "choice",
      "field": "waagen_typ",
      "count": 4
    },
    {
      "kind": "choice",
      "field": "eichklasse",
      "count": 4
    },
    {
      "kind": "choice",
      "field": "eichergebnis",
      "count": 3
    },
    {
      "kind": "record",
      "field": "einsatz",
      "targetEntity": "einsatzplanung"
    },
    {
      "kind": "record",
      "field": "kunde",
      "targetEntity": "kundenverwaltung"
    },
    {
      "kind": "record",
      "field": "eichprueferinnen",
      "targetEntity": "mitarbeiterverwaltung"
    }
  ]
};

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — runtime bundle first, generated label second. */
export function labelOf(entity: EntityKey, key: string): string {
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
