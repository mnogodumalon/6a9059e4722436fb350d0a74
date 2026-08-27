import type { Kundenverwaltung, Eichprotokoll } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MapRouteLinks } from '@/components/widgets/MapWidget';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface KundenverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Kundenverwaltung;
  /** 1:N „Eichprotokoll" (kunde): VOLLE Liste — der Block filtert auf diesen Record. */
  eichprotokollList: Eichprotokoll[];
  /** Zeilen-Klick → overlay.push auf das Eichprotokoll-Detail (nie der Edit-Dialog). */
  onOpenEichprotokoll: (record: Eichprotokoll) => void;
  /** Kontextuelles „+": öffnet den Eichprotokoll-Dialog mit diesem Record vorgesetzt. */
  onAddEichprotokoll: () => void;
}

export function KundenverwaltungDetails({
  record,
  eichprotokollList,
  onOpenEichprotokoll,
  onAddEichprotokoll,
}: KundenverwaltungDetailsProps) {
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('kundenverwaltung', 'firmenname')} value={record.fields.firmenname} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'ansprechpartner_vorname')} value={record.fields.ansprechpartner_vorname} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'ansprechpartner_nachname')} value={record.fields.ansprechpartner_nachname} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('kundenverwaltung', 'strasse')} value={record.fields.strasse} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'hausnummer')} value={record.fields.hausnummer} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'plz')} value={record.fields.plz} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'bundesland')} value={record.fields.bundesland} format="pill" />
        <RecordField label={fieldLabel('kundenverwaltung', 'standort')}>
          {record.fields.standort ? (
            <div className="space-y-1">
              <div>{record.fields.standort.info ?? `${record.fields.standort.lat}, ${record.fields.standort.long}`}</div>
              {/* Directions links — the map popup is hover-fleeting; the overlay
                  is the only mobile-reachable place for navigation. */}
              <MapRouteLinks lat={record.fields.standort.lat} long={record.fields.standort.long} />
            </div>
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('kundenverwaltung', 'notizen')} value={record.fields.notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('eichprotokoll')}
        items={eichprotokollList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: r.fields.protokollnummer ?? appLabel('eichprotokoll'), meta: r.fields.eichdatum })}
        onOpen={onOpenEichprotokoll}
        onAdd={onAddEichprotokoll}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.KUNDENVERWALTUNG} recordId={record.record_id} />
    </>
  );
}
