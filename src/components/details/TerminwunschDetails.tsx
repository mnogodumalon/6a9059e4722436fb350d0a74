import type { Terminwunsch, Einsatzplanung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MapRouteLinks } from '@/components/widgets/MapWidget';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface TerminwunschDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Terminwunsch;
  /** 1:N „Einsatzplanung" (terminwunsch): VOLLE Liste — der Block filtert auf diesen Record. */
  einsatzplanungList: Einsatzplanung[];
  /** Zeilen-Klick → overlay.push auf das Einsatzplanung-Detail (nie der Edit-Dialog). */
  onOpenEinsatzplanung: (record: Einsatzplanung) => void;
  /** Kontextuelles „+": öffnet den Einsatzplanung-Dialog mit diesem Record vorgesetzt. */
  onAddEinsatzplanung: () => void;
}

export function TerminwunschDetails({
  record,
  einsatzplanungList,
  onOpenEinsatzplanung,
  onAddEinsatzplanung,
}: TerminwunschDetailsProps) {
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('terminwunsch', 'kunde_firmenname')} value={record.fields.kunde_firmenname} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'kunde_vorname')} value={record.fields.kunde_vorname} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'kunde_nachname')} value={record.fields.kunde_nachname} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'kunde_telefon')} value={record.fields.kunde_telefon} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'kunde_email')} value={record.fields.kunde_email} format="email" />
        <RecordField label={fieldLabel('terminwunsch', 'einsatzort_strasse')} value={record.fields.einsatzort_strasse} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'einsatzort_hausnummer')} value={record.fields.einsatzort_hausnummer} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'einsatzort_plz')} value={record.fields.einsatzort_plz} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'einsatzort_ort')} value={record.fields.einsatzort_ort} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'einsatzort_geo')}>
          {record.fields.einsatzort_geo ? (
            <div className="space-y-1">
              <div>{record.fields.einsatzort_geo.info ?? `${record.fields.einsatzort_geo.lat}, ${record.fields.einsatzort_geo.long}`}</div>
              {/* Directions links — the map popup is hover-fleeting; the overlay
                  is the only mobile-reachable place for navigation. */}
              <MapRouteLinks lat={record.fields.einsatzort_geo.lat} long={record.fields.einsatzort_geo.long} />
            </div>
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('terminwunsch', 'waagenart')} value={record.fields.waagenart} format="pill" />
        <RecordField label={fieldLabel('terminwunsch', 'anzahl_waagen')} value={record.fields.anzahl_waagen} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'waagen_hersteller')} value={record.fields.waagen_hersteller} format="text" />
        <RecordField label={fieldLabel('terminwunsch', 'letzte_eichung')} value={record.fields.letzte_eichung} format="date" />
        <RecordField label={fieldLabel('terminwunsch', 'wunschdatum')} value={record.fields.wunschdatum} format="datetime" />
        <RecordField label={fieldLabel('terminwunsch', 'alternativdatum')} value={record.fields.alternativdatum} format="datetime" />
        <RecordField label={fieldLabel('terminwunsch', 'besonderheiten')} value={record.fields.besonderheiten} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('terminwunsch', 'datenschutz_zustimmung')} value={record.fields.datenschutz_zustimmung} format="bool" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('einsatzplanung')}
        items={einsatzplanungList.filter(r => extractRecordId(r.fields.terminwunsch) === record.record_id)}
        map={r => ({ name: r.fields.einsatztitel ?? appLabel('einsatzplanung'), meta: r.fields.einsatz_start })}
        onOpen={onOpenEinsatzplanung}
        onAdd={onAddEinsatzplanung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.TERMINWUNSCH} recordId={record.record_id} />
    </>
  );
}
