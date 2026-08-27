/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'kundenverwaltung'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.kundenverwaltung.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.kundenverwaltung.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.kundenverwaltung.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.kundenverwaltung              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   kundenverwaltung: firmenname, ansprechpartner_vorname, ansprechpartner_nachname, telefon, email, strasse, hausnummer, plz, …  ·  ← eichprotokoll (list + contextual +)
 *   mitarbeiterverwaltung: mitarbeiter_vorname, mitarbeiter_nachname, personalnummer, telefon_mitarbeiter, email_mitarbeiter, rolle, fuehrerscheinklasse, max_wochenstunden, …  ·  ← einsatzplanung (list + contextual +) · ← eichprotokoll (list + contextual +)
 *   fahrzeugverwaltung: bezeichnung, kennzeichen, fahrzeugtyp, hersteller, modell, ausstattung, max_nutzlast, zulassungsdatum, …  ·  ← einsatzplanung (list + contextual +)
 *   terminwunsch: kunde_firmenname, kunde_vorname, kunde_nachname, kunde_telefon, kunde_email, einsatzort_strasse, einsatzort_hausnummer, einsatzort_plz, …  ·  ← einsatzplanung (list + contextual +)
 *   einsatzplanung: einsatztitel, einsatz_start, einsatz_ende, status, terminwunsch, ort_strasse, ort_hausnummer, ort_plz, …  ·  → terminwunsch · → mitarbeiterverwaltung · → fahrzeugverwaltung · ← eichprotokoll (list + contextual +)
 *   eichprotokoll: protokollnummer, eichdatum, einsatz, kunde, eichprueferinnen, waagen_bezeichnung, waagen_typ, waagen_hersteller_protokoll, …  ·  → einsatzplanung · → kundenverwaltung · → mitarbeiterverwaltung
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Kundenverwaltung, Mitarbeiterverwaltung, Fahrzeugverwaltung, Terminwunsch, Einsatzplanung, Eichprotokoll } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichEinsatzplanung, enrichEichprotokoll } from '@/lib/enrich';
import type { EnrichedEinsatzplanung, EnrichedEichprotokoll } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { KundenverwaltungDialog, type KundenverwaltungDialogDefaults } from '@/components/dialogs/KundenverwaltungDialog';
import { KundenverwaltungDetails } from '@/components/details/KundenverwaltungDetails';
import { MitarbeiterverwaltungDialog, type MitarbeiterverwaltungDialogDefaults } from '@/components/dialogs/MitarbeiterverwaltungDialog';
import { MitarbeiterverwaltungDetails } from '@/components/details/MitarbeiterverwaltungDetails';
import { FahrzeugverwaltungDialog, type FahrzeugverwaltungDialogDefaults } from '@/components/dialogs/FahrzeugverwaltungDialog';
import { FahrzeugverwaltungDetails } from '@/components/details/FahrzeugverwaltungDetails';
import { TerminwunschDialog, type TerminwunschDialogDefaults } from '@/components/dialogs/TerminwunschDialog';
import { TerminwunschDetails } from '@/components/details/TerminwunschDetails';
import { EinsatzplanungDialog, type EinsatzplanungDialogDefaults } from '@/components/dialogs/EinsatzplanungDialog';
import { EinsatzplanungDetails } from '@/components/details/EinsatzplanungDetails';
import { EichprotokollDialog, type EichprotokollDialogDefaults } from '@/components/dialogs/EichprotokollDialog';
import { EichprotokollDetails } from '@/components/details/EichprotokollDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'kundenverwaltung'; record: Kundenverwaltung }
  | { type: 'mitarbeiterverwaltung'; record: Mitarbeiterverwaltung }
  | { type: 'fahrzeugverwaltung'; record: Fahrzeugverwaltung }
  | { type: 'terminwunsch'; record: Terminwunsch }
  | { type: 'einsatzplanung'; record: EnrichedEinsatzplanung }
  | { type: 'eichprotokoll'; record: EnrichedEichprotokoll };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  kundenverwaltung: EntityCrudApi<Kundenverwaltung, KundenverwaltungDialogDefaults>;
  mitarbeiterverwaltung: EntityCrudApi<Mitarbeiterverwaltung, MitarbeiterverwaltungDialogDefaults>;
  fahrzeugverwaltung: EntityCrudApi<Fahrzeugverwaltung, FahrzeugverwaltungDialogDefaults>;
  terminwunsch: EntityCrudApi<Terminwunsch, TerminwunschDialogDefaults>;
  einsatzplanung: EntityCrudApi<Einsatzplanung, EinsatzplanungDialogDefaults>;
  eichprotokoll: EntityCrudApi<Eichprotokoll, EichprotokollDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { kundenverwaltung: Kundenverwaltung[]; mitarbeiterverwaltung: Mitarbeiterverwaltung[]; fahrzeugverwaltung: Fahrzeugverwaltung[]; terminwunsch: Terminwunsch[]; einsatzplanung: EnrichedEinsatzplanung[]; eichprotokoll: EnrichedEichprotokoll[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  const [kundenverwaltungDialog, setKundenverwaltungDialog] = useState<{ defaults?: KundenverwaltungDialogDefaults; editing?: Kundenverwaltung } | null>(null);
  const [mitarbeiterverwaltungDialog, setMitarbeiterverwaltungDialog] = useState<{ defaults?: MitarbeiterverwaltungDialogDefaults; editing?: Mitarbeiterverwaltung } | null>(null);
  const [fahrzeugverwaltungDialog, setFahrzeugverwaltungDialog] = useState<{ defaults?: FahrzeugverwaltungDialogDefaults; editing?: Fahrzeugverwaltung } | null>(null);
  const [terminwunschDialog, setTerminwunschDialog] = useState<{ defaults?: TerminwunschDialogDefaults; editing?: Terminwunsch } | null>(null);
  const [einsatzplanungDialog, setEinsatzplanungDialog] = useState<{ defaults?: EinsatzplanungDialogDefaults; editing?: Einsatzplanung } | null>(null);
  const [eichprotokollDialog, setEichprotokollDialog] = useState<{ defaults?: EichprotokollDialogDefaults; editing?: Eichprotokoll } | null>(null);
  const enrichedEinsatzplanung = useMemo(() => enrichEinsatzplanung(data.einsatzplanung, { terminwunschMap: data.terminwunschMap, mitarbeiterverwaltungMap: data.mitarbeiterverwaltungMap, fahrzeugverwaltungMap: data.fahrzeugverwaltungMap }), [data.einsatzplanung, data.terminwunschMap, data.mitarbeiterverwaltungMap, data.fahrzeugverwaltungMap]);
  const enrichedEichprotokoll = useMemo(() => enrichEichprotokoll(data.eichprotokoll, { einsatzplanungMap: data.einsatzplanungMap, kundenverwaltungMap: data.kundenverwaltungMap, mitarbeiterverwaltungMap: data.mitarbeiterverwaltungMap }), [data.eichprotokoll, data.einsatzplanungMap, data.kundenverwaltungMap, data.mitarbeiterverwaltungMap]);

  function detailKundenverwaltung(record: Kundenverwaltung, push = false) {
    const item: OverlayItem = { type: 'kundenverwaltung', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitKundenverwaltung(fields: Kundenverwaltung['fields']) {
    const editing = kundenverwaltungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setKundenverwaltung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateKundenverwaltungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('kundenverwaltung')} — ${t('crud_updated')}`, async () => {
        data.setKundenverwaltung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateKundenverwaltungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createKundenverwaltungEntry(fields);
      undoToast(`${appLabel('kundenverwaltung')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailMitarbeiterverwaltung(record: Mitarbeiterverwaltung, push = false) {
    const item: OverlayItem = { type: 'mitarbeiterverwaltung', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitMitarbeiterverwaltung(fields: Mitarbeiterverwaltung['fields']) {
    const editing = mitarbeiterverwaltungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setMitarbeiterverwaltung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateMitarbeiterverwaltungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('mitarbeiterverwaltung')} — ${t('crud_updated')}`, async () => {
        data.setMitarbeiterverwaltung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateMitarbeiterverwaltungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createMitarbeiterverwaltungEntry(fields);
      undoToast(`${appLabel('mitarbeiterverwaltung')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailFahrzeugverwaltung(record: Fahrzeugverwaltung, push = false) {
    const item: OverlayItem = { type: 'fahrzeugverwaltung', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitFahrzeugverwaltung(fields: Fahrzeugverwaltung['fields']) {
    const editing = fahrzeugverwaltungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setFahrzeugverwaltung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateFahrzeugverwaltungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('fahrzeugverwaltung')} — ${t('crud_updated')}`, async () => {
        data.setFahrzeugverwaltung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateFahrzeugverwaltungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createFahrzeugverwaltungEntry(fields);
      undoToast(`${appLabel('fahrzeugverwaltung')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailTerminwunsch(record: Terminwunsch, push = false) {
    const item: OverlayItem = { type: 'terminwunsch', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitTerminwunsch(fields: Terminwunsch['fields']) {
    const editing = terminwunschDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setTerminwunsch(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateTerminwunschEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('terminwunsch')} — ${t('crud_updated')}`, async () => {
        data.setTerminwunsch(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateTerminwunschEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createTerminwunschEntry(fields);
      undoToast(`${appLabel('terminwunsch')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailEinsatzplanung(record: Einsatzplanung, push = false) {
    const rec = enrichedEinsatzplanung.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'einsatzplanung', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitEinsatzplanung(fields: Einsatzplanung['fields']) {
    const editing = einsatzplanungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setEinsatzplanung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateEinsatzplanungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('einsatzplanung')} — ${t('crud_updated')}`, async () => {
        data.setEinsatzplanung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateEinsatzplanungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createEinsatzplanungEntry(fields);
      undoToast(`${appLabel('einsatzplanung')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailEichprotokoll(record: Eichprotokoll, push = false) {
    const rec = enrichedEichprotokoll.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'eichprotokoll', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitEichprotokoll(fields: Eichprotokoll['fields']) {
    const editing = eichprotokollDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setEichprotokoll(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateEichprotokollEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('eichprotokoll')} — ${t('crud_updated')}`, async () => {
        data.setEichprotokoll(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateEichprotokollEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createEichprotokollEntry(fields);
      undoToast(`${appLabel('eichprotokoll')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <KundenverwaltungDialog
        open={kundenverwaltungDialog !== null}
        onClose={() => setKundenverwaltungDialog(null)}
        onSubmit={submitKundenverwaltung}
        defaultValues={kundenverwaltungDialog?.defaults}
        recordId={kundenverwaltungDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Kundenverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Kundenverwaltung']}
      />
      <MitarbeiterverwaltungDialog
        open={mitarbeiterverwaltungDialog !== null}
        onClose={() => setMitarbeiterverwaltungDialog(null)}
        onSubmit={submitMitarbeiterverwaltung}
        defaultValues={mitarbeiterverwaltungDialog?.defaults}
        recordId={mitarbeiterverwaltungDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Mitarbeiterverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Mitarbeiterverwaltung']}
      />
      <FahrzeugverwaltungDialog
        open={fahrzeugverwaltungDialog !== null}
        onClose={() => setFahrzeugverwaltungDialog(null)}
        onSubmit={submitFahrzeugverwaltung}
        defaultValues={fahrzeugverwaltungDialog?.defaults}
        recordId={fahrzeugverwaltungDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Fahrzeugverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Fahrzeugverwaltung']}
      />
      <TerminwunschDialog
        open={terminwunschDialog !== null}
        onClose={() => setTerminwunschDialog(null)}
        onSubmit={submitTerminwunsch}
        defaultValues={terminwunschDialog?.defaults}
        recordId={terminwunschDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Terminwunsch']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Terminwunsch']}
      />
      <EinsatzplanungDialog
        open={einsatzplanungDialog !== null}
        onClose={() => setEinsatzplanungDialog(null)}
        onSubmit={submitEinsatzplanung}
        defaultValues={einsatzplanungDialog?.defaults}
        recordId={einsatzplanungDialog?.editing?.record_id}
        terminwunschList={data.terminwunsch}
        mitarbeiterverwaltungList={data.mitarbeiterverwaltung}
        fahrzeugverwaltungList={data.fahrzeugverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Einsatzplanung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Einsatzplanung']}
      />
      <EichprotokollDialog
        open={eichprotokollDialog !== null}
        onClose={() => setEichprotokollDialog(null)}
        onSubmit={submitEichprotokoll}
        defaultValues={eichprotokollDialog?.defaults}
        recordId={eichprotokollDialog?.editing?.record_id}
        einsatzplanungList={data.einsatzplanung}
        kundenverwaltungList={data.kundenverwaltung}
        mitarbeiterverwaltungList={data.mitarbeiterverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Eichprotokoll']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Eichprotokoll']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'kundenverwaltung') {
            return (
              <>
                <RecordHeader title={top.record.fields.firmenname ?? appLabel('kundenverwaltung')} subtitle={undefined} />
                <KundenverwaltungDetails
                  record={top.record}
                  eichprotokollList={data.eichprotokoll}
                  onOpenEichprotokoll={(r) => detailEichprotokoll(r, true)}
                  onAddEichprotokoll={() => setEichprotokollDialog({ defaults: { kunde: createRecordUrl(APP_IDS.KUNDENVERWALTUNG, top.record.record_id) } })}
                />
              </>
            );
          }
          if (top.type === 'mitarbeiterverwaltung') {
            return (
              <>
                <RecordHeader title={top.record.fields.mitarbeiter_vorname ?? appLabel('mitarbeiterverwaltung')} subtitle={undefined} />
                <MitarbeiterverwaltungDetails
                  record={top.record}
                  einsatzplanungList={data.einsatzplanung}
                  onOpenEinsatzplanung={(r) => detailEinsatzplanung(r, true)}
                  onAddEinsatzplanung={() => setEinsatzplanungDialog({ defaults: { mitarbeiter: [createRecordUrl(APP_IDS.MITARBEITERVERWALTUNG, top.record.record_id)] } })}
                  eichprotokollList={data.eichprotokoll}
                  onOpenEichprotokoll={(r) => detailEichprotokoll(r, true)}
                  onAddEichprotokoll={() => setEichprotokollDialog({ defaults: { eichprueferinnen: [createRecordUrl(APP_IDS.MITARBEITERVERWALTUNG, top.record.record_id)] } })}
                />
              </>
            );
          }
          if (top.type === 'fahrzeugverwaltung') {
            return (
              <>
                <RecordHeader title={top.record.fields.bezeichnung ?? appLabel('fahrzeugverwaltung')} subtitle={top.record.fields.zulassungsdatum ? formatDate(top.record.fields.zulassungsdatum) : undefined} />
                <FahrzeugverwaltungDetails
                  record={top.record}
                  einsatzplanungList={data.einsatzplanung}
                  onOpenEinsatzplanung={(r) => detailEinsatzplanung(r, true)}
                  onAddEinsatzplanung={() => setEinsatzplanungDialog({ defaults: { fahrzeug: createRecordUrl(APP_IDS.FAHRZEUGVERWALTUNG, top.record.record_id) } })}
                />
              </>
            );
          }
          if (top.type === 'terminwunsch') {
            return (
              <>
                <RecordHeader title={top.record.fields.kunde_firmenname ?? appLabel('terminwunsch')} subtitle={top.record.fields.letzte_eichung ? formatDate(top.record.fields.letzte_eichung) : undefined} />
                <TerminwunschDetails
                  record={top.record}
                  einsatzplanungList={data.einsatzplanung}
                  onOpenEinsatzplanung={(r) => detailEinsatzplanung(r, true)}
                  onAddEinsatzplanung={() => setEinsatzplanungDialog({ defaults: { terminwunsch: createRecordUrl(APP_IDS.TERMINWUNSCH, top.record.record_id) } })}
                />
              </>
            );
          }
          if (top.type === 'einsatzplanung') {
            return (
              <>
                <RecordHeader title={top.record.fields.einsatztitel ?? appLabel('einsatzplanung')} subtitle={top.record.fields.einsatz_start ? formatDate(top.record.fields.einsatz_start) : undefined} />
                <EinsatzplanungDetails
                  record={top.record}
                  terminwunschList={data.terminwunsch}
                  onOpenTerminwunsch={(r) => detailTerminwunsch(r, true)}
                  mitarbeiterverwaltungList={data.mitarbeiterverwaltung}
                  fahrzeugverwaltungList={data.fahrzeugverwaltung}
                  onOpenFahrzeugverwaltung={(r) => detailFahrzeugverwaltung(r, true)}
                  eichprotokollList={data.eichprotokoll}
                  onOpenEichprotokoll={(r) => detailEichprotokoll(r, true)}
                  onAddEichprotokoll={() => setEichprotokollDialog({ defaults: { einsatz: createRecordUrl(APP_IDS.EINSATZPLANUNG, top.record.record_id) } })}
                />
              </>
            );
          }
          if (top.type === 'eichprotokoll') {
            return (
              <>
                <RecordHeader title={top.record.fields.protokollnummer ?? appLabel('eichprotokoll')} subtitle={top.record.fields.eichdatum ? formatDate(top.record.fields.eichdatum) : undefined} />
                <EichprotokollDetails
                  record={top.record}
                  einsatzplanungList={data.einsatzplanung}
                  onOpenEinsatzplanung={(r) => detailEinsatzplanung(r, true)}
                  kundenverwaltungList={data.kundenverwaltung}
                  onOpenKundenverwaltung={(r) => detailKundenverwaltung(r, true)}
                  mitarbeiterverwaltungList={data.mitarbeiterverwaltung}
                />
              </>
            );
          }
          return null;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'kundenverwaltung') setKundenverwaltungDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'mitarbeiterverwaltung') setMitarbeiterverwaltungDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'fahrzeugverwaltung') setFahrzeugverwaltungDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'terminwunsch') setTerminwunschDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'einsatzplanung') setEinsatzplanungDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'eichprotokoll') setEichprotokollDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    kundenverwaltung: {
      openCreate: (defaults?: KundenverwaltungDialogDefaults) => setKundenverwaltungDialog({ defaults }),
      openEdit: (record: Kundenverwaltung) => setKundenverwaltungDialog({ editing: record, defaults: record.fields }),
      openDetail: (record: Kundenverwaltung) => detailKundenverwaltung(record, false),
    },
    mitarbeiterverwaltung: {
      openCreate: (defaults?: MitarbeiterverwaltungDialogDefaults) => setMitarbeiterverwaltungDialog({ defaults }),
      openEdit: (record: Mitarbeiterverwaltung) => setMitarbeiterverwaltungDialog({ editing: record, defaults: record.fields }),
      openDetail: (record: Mitarbeiterverwaltung) => detailMitarbeiterverwaltung(record, false),
    },
    fahrzeugverwaltung: {
      openCreate: (defaults?: FahrzeugverwaltungDialogDefaults) => setFahrzeugverwaltungDialog({ defaults }),
      openEdit: (record: Fahrzeugverwaltung) => setFahrzeugverwaltungDialog({ editing: record, defaults: record.fields }),
      openDetail: (record: Fahrzeugverwaltung) => detailFahrzeugverwaltung(record, false),
    },
    terminwunsch: {
      openCreate: (defaults?: TerminwunschDialogDefaults) => setTerminwunschDialog({ defaults }),
      openEdit: (record: Terminwunsch) => setTerminwunschDialog({ editing: record, defaults: record.fields }),
      openDetail: (record: Terminwunsch) => detailTerminwunsch(record, false),
    },
    einsatzplanung: {
      openCreate: (defaults?: EinsatzplanungDialogDefaults) => setEinsatzplanungDialog({ defaults }),
      openEdit: (record: Einsatzplanung) => setEinsatzplanungDialog({ editing: record, defaults: record.fields }),
      openDetail: (record: Einsatzplanung) => detailEinsatzplanung(record, false),
    },
    eichprotokoll: {
      openCreate: (defaults?: EichprotokollDialogDefaults) => setEichprotokollDialog({ defaults }),
      openEdit: (record: Eichprotokoll) => setEichprotokollDialog({ editing: record, defaults: record.fields }),
      openDetail: (record: Eichprotokoll) => detailEichprotokoll(record, false),
    },
    enriched: { kundenverwaltung: data.kundenverwaltung, mitarbeiterverwaltung: data.mitarbeiterverwaltung, fahrzeugverwaltung: data.fahrzeugverwaltung, terminwunsch: data.terminwunsch, einsatzplanung: enrichedEinsatzplanung, eichprotokoll: enrichedEichprotokoll },
  };
}
