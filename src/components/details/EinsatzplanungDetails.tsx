import type { Einsatzplanung, Terminwunsch, Mitarbeiterverwaltung, Fahrzeugverwaltung, Eichprotokoll } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MapRouteLinks } from '@/components/widgets/MapWidget';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface EinsatzplanungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Einsatzplanung;
  /** N:1-Ziel „Terminwunsch": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  terminwunschList: Terminwunsch[];
  /** Klick auf die Terminwunsch-Relation → overlay.push auf dessen Detail. */
  onOpenTerminwunsch?: (record: Terminwunsch) => void;
  /** N:1-Ziel „Mitarbeiterverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  mitarbeiterverwaltungList: Mitarbeiterverwaltung[];
  /** Reserviert — Mitarbeiterverwaltung ist hier nur über ein Mehrfach-Feld verknüpft (Text-Join, keine Einzel-Relation); Übergabe erlaubt, aber ohne Wirkung. */
  onOpenMitarbeiterverwaltung?: (record: Mitarbeiterverwaltung) => void;
  /** N:1-Ziel „Fahrzeugverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  fahrzeugverwaltungList: Fahrzeugverwaltung[];
  /** Klick auf die Fahrzeugverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenFahrzeugverwaltung?: (record: Fahrzeugverwaltung) => void;
  /** 1:N „Eichprotokoll" (einsatz): VOLLE Liste — der Block filtert auf diesen Record. */
  eichprotokollList: Eichprotokoll[];
  /** Zeilen-Klick → overlay.push auf das Eichprotokoll-Detail (nie der Edit-Dialog). */
  onOpenEichprotokoll: (record: Eichprotokoll) => void;
  /** Kontextuelles „+": öffnet den Eichprotokoll-Dialog mit diesem Record vorgesetzt. */
  onAddEichprotokoll: () => void;
}

export function EinsatzplanungDetails({
  record,
  terminwunschList,
  onOpenTerminwunsch,
  mitarbeiterverwaltungList,
  fahrzeugverwaltungList,
  onOpenFahrzeugverwaltung,
  eichprotokollList,
  onOpenEichprotokoll,
  onAddEichprotokoll,
}: EinsatzplanungDetailsProps) {
  const terminwunschTarget = terminwunschList.find(r => r.record_id === extractRecordId(record.fields.terminwunsch));
  const fahrzeugTarget = fahrzeugverwaltungList.find(r => r.record_id === extractRecordId(record.fields.fahrzeug));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('einsatzplanung', 'einsatztitel')} value={record.fields.einsatztitel} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'einsatz_start')} value={record.fields.einsatz_start} format="datetime" />
        <RecordField label={fieldLabel('einsatzplanung', 'einsatz_ende')} value={record.fields.einsatz_ende} format="datetime" />
        <RecordField label={fieldLabel('einsatzplanung', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('einsatzplanung', 'ort_strasse')} value={record.fields.ort_strasse} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'ort_hausnummer')} value={record.fields.ort_hausnummer} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'ort_plz')} value={record.fields.ort_plz} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'ort_ort')} value={record.fields.ort_ort} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'ort_geo')}>
          {record.fields.ort_geo ? (
            <div className="space-y-1">
              <div>{record.fields.ort_geo.info ?? `${record.fields.ort_geo.lat}, ${record.fields.ort_geo.long}`}</div>
              {/* Directions links — the map popup is hover-fleeting; the overlay
                  is the only mobile-reachable place for navigation. */}
              <MapRouteLinks lat={record.fields.ort_geo.lat} long={record.fields.ort_geo.long} />
            </div>
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('einsatzplanung', 'routen_position')} value={record.fields.routen_position} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'geschaetzte_fahrtzeit')} value={record.fields.geschaetzte_fahrtzeit} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'geschaetzte_einsatzdauer')} value={record.fields.geschaetzte_einsatzdauer} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'mitarbeiter')} value={Array.isArray(record.fields.mitarbeiter) ? record.fields.mitarbeiter.map((u: unknown) => mitarbeiterverwaltungList.find(t => t.record_id === extractRecordId(u))?.fields.mitarbeiter_vorname ?? '—').join(', ') : null} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'arbeitszeit_konform')} value={record.fields.arbeitszeit_konform} format="bool" />
        <RecordField label={fieldLabel('einsatzplanung', 'gesamtarbeitszeit_minuten')} value={record.fields.gesamtarbeitszeit_minuten} format="text" />
        <RecordField label={fieldLabel('einsatzplanung', 'interne_notizen')} value={record.fields.interne_notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('einsatzplanung', 'terminwunsch')}
          name={terminwunschTarget?.fields.kunde_firmenname ?? '—'}
          meta={[terminwunschTarget?.fields.kunde_telefon, terminwunschTarget?.fields.kunde_email].filter(Boolean).join(' · ') || undefined}
          onClick={terminwunschTarget && onOpenTerminwunsch ? () => onOpenTerminwunsch!(terminwunschTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('einsatzplanung', 'fahrzeug')}
          name={fahrzeugTarget?.fields.bezeichnung ?? '—'}
          meta={[fahrzeugTarget?.fields.kennzeichen, fahrzeugTarget?.fields.hersteller].filter(Boolean).join(' · ') || undefined}
          onClick={fahrzeugTarget && onOpenFahrzeugverwaltung ? () => onOpenFahrzeugverwaltung!(fahrzeugTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('eichprotokoll')}
        items={eichprotokollList.filter(r => extractRecordId(r.fields.einsatz) === record.record_id)}
        map={r => ({ name: r.fields.protokollnummer ?? appLabel('eichprotokoll'), meta: r.fields.eichdatum })}
        onOpen={onOpenEichprotokoll}
        onAdd={onAddEichprotokoll}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.EINSATZPLANUNG} recordId={record.record_id} />
    </>
  );
}
