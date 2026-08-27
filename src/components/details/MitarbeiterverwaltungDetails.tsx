import type { Mitarbeiterverwaltung, Einsatzplanung, Eichprotokoll } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface MitarbeiterverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Mitarbeiterverwaltung;
  /** 1:N „Einsatzplanung" (mitarbeiter): VOLLE Liste — der Block filtert auf diesen Record. */
  einsatzplanungList: Einsatzplanung[];
  /** Zeilen-Klick → overlay.push auf das Einsatzplanung-Detail (nie der Edit-Dialog). */
  onOpenEinsatzplanung: (record: Einsatzplanung) => void;
  /** Kontextuelles „+": öffnet den Einsatzplanung-Dialog mit diesem Record vorgesetzt. */
  onAddEinsatzplanung: () => void;
  /** 1:N „Eichprotokoll" (eichprueferinnen): VOLLE Liste — der Block filtert auf diesen Record. */
  eichprotokollList: Eichprotokoll[];
  /** Zeilen-Klick → overlay.push auf das Eichprotokoll-Detail (nie der Edit-Dialog). */
  onOpenEichprotokoll: (record: Eichprotokoll) => void;
  /** Kontextuelles „+": öffnet den Eichprotokoll-Dialog mit diesem Record vorgesetzt. */
  onAddEichprotokoll: () => void;
}

export function MitarbeiterverwaltungDetails({
  record,
  einsatzplanungList,
  onOpenEinsatzplanung,
  onAddEinsatzplanung,
  eichprotokollList,
  onOpenEichprotokoll,
  onAddEichprotokoll,
}: MitarbeiterverwaltungDetailsProps) {
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'mitarbeiter_vorname')} value={record.fields.mitarbeiter_vorname} format="text" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'mitarbeiter_nachname')} value={record.fields.mitarbeiter_nachname} format="text" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'personalnummer')} value={record.fields.personalnummer} format="text" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'telefon_mitarbeiter')} value={record.fields.telefon_mitarbeiter} format="text" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'email_mitarbeiter')} value={record.fields.email_mitarbeiter} format="email" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'rolle')} value={Array.isArray(record.fields.rolle) ? record.fields.rolle.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'fuehrerscheinklasse')} value={Array.isArray(record.fields.fuehrerscheinklasse) ? record.fields.fuehrerscheinklasse.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'max_wochenstunden')} value={record.fields.max_wochenstunden} format="text" />
        <RecordField label={fieldLabel('mitarbeiterverwaltung', 'notizen_mitarbeiter')} value={record.fields.notizen_mitarbeiter} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('einsatzplanung')}
        items={einsatzplanungList.filter(r => Array.isArray(r.fields.mitarbeiter) && r.fields.mitarbeiter.some((u: unknown) => extractRecordId(u) === record.record_id))}
        map={r => ({ name: r.fields.einsatztitel ?? appLabel('einsatzplanung'), meta: r.fields.einsatz_start })}
        onOpen={onOpenEinsatzplanung}
        onAdd={onAddEinsatzplanung}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('eichprotokoll')}
        items={eichprotokollList.filter(r => Array.isArray(r.fields.eichprueferinnen) && r.fields.eichprueferinnen.some((u: unknown) => extractRecordId(u) === record.record_id))}
        map={r => ({ name: r.fields.protokollnummer ?? appLabel('eichprotokoll'), meta: r.fields.eichdatum })}
        onOpen={onOpenEichprotokoll}
        onAdd={onAddEichprotokoll}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.MITARBEITERVERWALTUNG} recordId={record.record_id} />
    </>
  );
}
