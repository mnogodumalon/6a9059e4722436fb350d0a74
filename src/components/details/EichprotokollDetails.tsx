import type { Eichprotokoll, Einsatzplanung, Kundenverwaltung, Mitarbeiterverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';

export interface EichprotokollDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Eichprotokoll;
  /** N:1-Ziel „Einsatzplanung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  einsatzplanungList: Einsatzplanung[];
  /** Klick auf die Einsatzplanung-Relation → overlay.push auf dessen Detail. */
  onOpenEinsatzplanung?: (record: Einsatzplanung) => void;
  /** N:1-Ziel „Kundenverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  kundenverwaltungList: Kundenverwaltung[];
  /** Klick auf die Kundenverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenKundenverwaltung?: (record: Kundenverwaltung) => void;
  /** N:1-Ziel „Mitarbeiterverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  mitarbeiterverwaltungList: Mitarbeiterverwaltung[];
  /** Reserviert — Mitarbeiterverwaltung ist hier nur über ein Mehrfach-Feld verknüpft (Text-Join, keine Einzel-Relation); Übergabe erlaubt, aber ohne Wirkung. */
  onOpenMitarbeiterverwaltung?: (record: Mitarbeiterverwaltung) => void;
}

export function EichprotokollDetails({
  record,
  einsatzplanungList,
  onOpenEinsatzplanung,
  kundenverwaltungList,
  onOpenKundenverwaltung,
  mitarbeiterverwaltungList,
}: EichprotokollDetailsProps) {
  const einsatzTarget = einsatzplanungList.find(r => r.record_id === extractRecordId(record.fields.einsatz));
  const kundeTarget = kundenverwaltungList.find(r => r.record_id === extractRecordId(record.fields.kunde));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('eichprotokoll', 'protokollnummer')} value={record.fields.protokollnummer} format="text" />
        <RecordField label={fieldLabel('eichprotokoll', 'eichdatum')} value={record.fields.eichdatum} format="date" />
        <RecordField label={fieldLabel('eichprotokoll', 'eichprueferinnen')} value={Array.isArray(record.fields.eichprueferinnen) ? record.fields.eichprueferinnen.map((u: unknown) => mitarbeiterverwaltungList.find(t => t.record_id === extractRecordId(u))?.fields.mitarbeiter_vorname ?? '—').join(', ') : null} format="text" />
        <RecordField label={fieldLabel('eichprotokoll', 'waagen_bezeichnung')} value={record.fields.waagen_bezeichnung} format="text" />
        <RecordField label={fieldLabel('eichprotokoll', 'waagen_typ')} value={record.fields.waagen_typ} format="pill" />
        <RecordField label={fieldLabel('eichprotokoll', 'waagen_hersteller_protokoll')} value={record.fields.waagen_hersteller_protokoll} format="text" />
        <RecordField label={fieldLabel('eichprotokoll', 'seriennummer')} value={record.fields.seriennummer} format="text" />
        <RecordField label={fieldLabel('eichprotokoll', 'nennlast')} value={record.fields.nennlast} format="text" />
        <RecordField label={fieldLabel('eichprotokoll', 'eichklasse')} value={record.fields.eichklasse} format="pill" />
        <RecordField label={fieldLabel('eichprotokoll', 'pruefgewichte')} value={record.fields.pruefgewichte} format="text" />
        <RecordField label={fieldLabel('eichprotokoll', 'eichergebnis')} value={record.fields.eichergebnis} format="pill" />
        <RecordField label={fieldLabel('eichprotokoll', 'maengel_bemerkungen')} value={record.fields.maengel_bemerkungen} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('eichprotokoll', 'naechste_eichung_faellig')} value={record.fields.naechste_eichung_faellig} format="date" />
        <RecordField label={fieldLabel('eichprotokoll', 'unterschrift_eichprueefer')} className="md:col-span-2">
          {record.fields.unterschrift_eichprueefer ? (
            <MediaThumbnail src={record.fields.unterschrift_eichprueefer as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('eichprotokoll', 'firmenstempel')} className="md:col-span-2">
          {record.fields.firmenstempel ? (
            <MediaThumbnail src={record.fields.firmenstempel as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('eichprotokoll', 'weitere_dokumente')} className="md:col-span-2">
          {record.fields.weitere_dokumente ? (
            <MediaThumbnail src={record.fields.weitere_dokumente as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('eichprotokoll', 'einsatz')}
          name={einsatzTarget?.fields.einsatztitel ?? '—'}
          meta={[einsatzTarget?.fields.ort_strasse, einsatzTarget?.fields.ort_hausnummer].filter(Boolean).join(' · ') || undefined}
          onClick={einsatzTarget && onOpenEinsatzplanung ? () => onOpenEinsatzplanung!(einsatzTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('eichprotokoll', 'kunde')}
          name={kundeTarget?.fields.firmenname ?? '—'}
          meta={[kundeTarget?.fields.telefon, kundeTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={kundeTarget && onOpenKundenverwaltung ? () => onOpenKundenverwaltung!(kundeTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.EICHPROTOKOLL} recordId={record.record_id} />
    </>
  );
}
