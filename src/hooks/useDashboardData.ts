import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Kundenverwaltung, Mitarbeiterverwaltung, Fahrzeugverwaltung, Terminwunsch, Einsatzplanung, Eichprotokoll } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { t } from '@/i18n';

/** Dashboard data + the OPTIMISTIC-WRITE API.
 *
 *  The per-entity setters (`set<Entity>`) are exported for exactly one job:
 *  optimistic updates on drag writes (onEventDrop / onEventResize /
 *  onCardMove). Call the setter FIRST — the bar/card lands instantly — then
 *  fire the PATCH in the background and call `fetchAll()` ONLY in the catch.
 *  Never await the PATCH before updating state (the UI freezes for the full
 *  round-trip on every drag) and never refetch after a successful write.
 *  There is no other mechanism (no `__optimistic`, no `mutate`).
 */
export function useDashboardData() {
  const [kundenverwaltung, setKundenverwaltung] = useState<Kundenverwaltung[]>([]);
  const [mitarbeiterverwaltung, setMitarbeiterverwaltung] = useState<Mitarbeiterverwaltung[]>([]);
  const [fahrzeugverwaltung, setFahrzeugverwaltung] = useState<Fahrzeugverwaltung[]>([]);
  const [terminwunsch, setTerminwunsch] = useState<Terminwunsch[]>([]);
  const [einsatzplanung, setEinsatzplanung] = useState<Einsatzplanung[]>([]);
  const [eichprotokoll, setEichprotokoll] = useState<Eichprotokoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [kundenverwaltungData, mitarbeiterverwaltungData, fahrzeugverwaltungData, terminwunschData, einsatzplanungData, eichprotokollData] = await Promise.all([
        LivingAppsService.getKundenverwaltung(),
        LivingAppsService.getMitarbeiterverwaltung(),
        LivingAppsService.getFahrzeugverwaltung(),
        LivingAppsService.getTerminwunsch(),
        LivingAppsService.getEinsatzplanung(),
        LivingAppsService.getEichprotokoll(),
      ]);
      setKundenverwaltung(kundenverwaltungData);
      setMitarbeiterverwaltung(mitarbeiterverwaltungData);
      setFahrzeugverwaltung(fahrzeugverwaltungData);
      setTerminwunsch(terminwunschData);
      setEinsatzplanung(einsatzplanungData);
      setEichprotokoll(eichprotokollData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(t('data_load_failed')));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [kundenverwaltungData, mitarbeiterverwaltungData, fahrzeugverwaltungData, terminwunschData, einsatzplanungData, eichprotokollData] = await Promise.all([
          LivingAppsService.getKundenverwaltung(),
          LivingAppsService.getMitarbeiterverwaltung(),
          LivingAppsService.getFahrzeugverwaltung(),
          LivingAppsService.getTerminwunsch(),
          LivingAppsService.getEinsatzplanung(),
          LivingAppsService.getEichprotokoll(),
        ]);
        setKundenverwaltung(kundenverwaltungData);
        setMitarbeiterverwaltung(mitarbeiterverwaltungData);
        setFahrzeugverwaltung(fahrzeugverwaltungData);
        setTerminwunsch(terminwunschData);
        setEinsatzplanung(einsatzplanungData);
        setEichprotokoll(eichprotokollData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    // assistant:data-changed comes from the assistant (<la-klar-assistant>)
    // after every mutation. The element additionally fires the legacy
    // dashboard-refresh event for OLD deployed bundles — do NOT subscribe to
    // both here, or every mutation fetches twice.
    window.addEventListener('assistant:data-changed', handleRefresh);
    return () => window.removeEventListener('assistant:data-changed', handleRefresh);
  }, []);

  const kundenverwaltungMap = useMemo(() => {
    const m = new Map<string, Kundenverwaltung>();
    kundenverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kundenverwaltung]);

  const mitarbeiterverwaltungMap = useMemo(() => {
    const m = new Map<string, Mitarbeiterverwaltung>();
    mitarbeiterverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [mitarbeiterverwaltung]);

  const fahrzeugverwaltungMap = useMemo(() => {
    const m = new Map<string, Fahrzeugverwaltung>();
    fahrzeugverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [fahrzeugverwaltung]);

  const terminwunschMap = useMemo(() => {
    const m = new Map<string, Terminwunsch>();
    terminwunsch.forEach(r => m.set(r.record_id, r));
    return m;
  }, [terminwunsch]);

  const einsatzplanungMap = useMemo(() => {
    const m = new Map<string, Einsatzplanung>();
    einsatzplanung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [einsatzplanung]);

  return { kundenverwaltung, setKundenverwaltung, mitarbeiterverwaltung, setMitarbeiterverwaltung, fahrzeugverwaltung, setFahrzeugverwaltung, terminwunsch, setTerminwunsch, einsatzplanung, setEinsatzplanung, eichprotokoll, setEichprotokoll, loading, error, fetchAll, kundenverwaltungMap, mitarbeiterverwaltungMap, fahrzeugverwaltungMap, terminwunschMap, einsatzplanungMap };
}

/** The hook's return — the `data` prop of DashboardOverview in the Ready-Wrapper form. */
export type DashboardData = ReturnType<typeof useDashboardData>;