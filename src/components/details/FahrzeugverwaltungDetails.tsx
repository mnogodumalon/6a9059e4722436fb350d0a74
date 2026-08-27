import type { Fahrzeugverwaltung, Einsatzplanung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface FahrzeugverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Fahrzeugverwaltung;
  /** 1:N „Einsatzplanung" (fahrzeug): VOLLE Liste — der Block filtert auf diesen Record. */
  einsatzplanungList: Einsatzplanung[];
  /** Zeilen-Klick → overlay.push auf das Einsatzplanung-Detail (nie der Edit-Dialog). */
  onOpenEinsatzplanung: (record: Einsatzplanung) => void;
  /** Kontextuelles „+": öffnet den Einsatzplanung-Dialog mit diesem Record vorgesetzt. */
  onAddEinsatzplanung: () => void;
}

export function FahrzeugverwaltungDetails({
  record,
  einsatzplanungList,
  onOpenEinsatzplanung,
  onAddEinsatzplanung,
}: FahrzeugverwaltungDetailsProps) {
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'bezeichnung')} value={record.fields.bezeichnung} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'kennzeichen')} value={record.fields.kennzeichen} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'fahrzeugtyp')} value={record.fields.fahrzeugtyp} format="pill" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'hersteller')} value={record.fields.hersteller} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'modell')} value={record.fields.modell} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'ausstattung')} value={record.fields.ausstattung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'max_nutzlast')} value={record.fields.max_nutzlast} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'zulassungsdatum')} value={record.fields.zulassungsdatum} format="date" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'naechste_hauptuntersuchung')} value={record.fields.naechste_hauptuntersuchung} format="date" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'naechste_fahrzeugeichung')} value={record.fields.naechste_fahrzeugeichung} format="date" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'notizen_fahrzeug')} value={record.fields.notizen_fahrzeug} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('einsatzplanung')}
        items={einsatzplanungList.filter(r => extractRecordId(r.fields.fahrzeug) === record.record_id)}
        map={r => ({ name: r.fields.einsatztitel ?? appLabel('einsatzplanung'), meta: r.fields.einsatz_start })}
        onOpen={onOpenEinsatzplanung}
        onAdd={onAddEinsatzplanung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.FAHRZEUGVERWALTUNG} recordId={record.record_id} />
    </>
  );
}
