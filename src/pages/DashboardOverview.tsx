import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { tx, appLabel } from '@/i18n';
import { useState, useMemo } from 'react';
import { format, parseISO, isToday, isTomorrow, isPast, startOfDay, isAfter, isBefore, addDays } from 'date-fns';
import { dateFnsLocale } from '@/i18n';
import { LivingAppsService, extractRecordId } from '@/services/livingAppsService';
import { lookupOption } from '@/types/app';
import { formatDate, formatDateTime, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import {
  CalendarWidget,
  type CalendarEvent,
  type CalendarTone,
} from '@/components/widgets/CalendarWidget';
import {
  IconCalendarPlus,
  IconClipboardCheck,
  IconAlertTriangle,
  IconTruck,
  IconBuildingFactory2,
  IconCheckbox,
} from '@tabler/icons-react';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const {
    kundenverwaltung,
    mitarbeiterverwaltung,
    fahrzeugverwaltung,
    terminwunsch,
    einsatzplanung,
    setEinsatzplanung,
    fetchAll,
  } = data;

  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type === 'einsatzplanung') {
        const rec = top.record;
        const status = lookupKey(rec.fields.status);
        if (status === 'anfrage_eingegangen' || status === 'geplant') {
          return {
            label: tx('Einsatz bestätigen'),
            onClick: () => advanceEinsatz(rec),
          };
        }
        if (status === 'bestaetigt') {
          return {
            label: tx('Einsatz starten'),
            onClick: () => advanceEinsatzToInProgress(rec),
          };
        }
        if (status === 'in_durchfuehrung') {
          return {
            label: tx('Einsatz abschließen'),
            onClick: () => abschliessenEinsatz(rec),
          };
        }
      }
      if (top.type === 'terminwunsch') {
        const rec = top.record;
        return {
          label: tx('Einsatz einplanen'),
          onClick: () => crud.einsatzplanung.openCreate({ terminwunsch: rec.record_id }),
        };
      }
      return undefined;
    },
  });

  const enrichedEinsatzplanung = crud.enriched.einsatzplanung;

  const clock = useClock();
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  // ── Derived data ─────────────────────────────────────────────────────────
  const todayKey = format(clock, 'yyyy-MM-dd');

  // Build a set of terminwunsch IDs that already have an Einsatz
  const assignedTerminwunschIds = useMemo(() => {
    const ids = new Set<string>();
    for (const e of einsatzplanung) {
      const id = extractRecordId(e.fields.terminwunsch);
      if (id) ids.add(id);
    }
    return ids;
  }, [einsatzplanung]);

  // Unbearbeitete Terminwünsche (no einsatz yet)
  const offeneTerminwuensche = useMemo(() =>
    terminwunsch
      .filter(t => !assignedTerminwunschIds.has(t.record_id))
      .sort((a, b) => (a.fields.wunschdatum ?? '').localeCompare(b.fields.wunschdatum ?? '')),
    [terminwunsch, assignedTerminwunschIds]
  );

  // Einsätze heute
  const heutigeEinsaetze = useMemo(() =>
    einsatzplanung.filter(e => {
      const s = e.fields.einsatz_start;
      return s && s.startsWith(todayKey);
    }),
    [einsatzplanung, todayKey]
  );

  // Einsätze diese Woche (heute bis in 7 Tagen)
  const dieseWocheEinsaetze = useMemo(() => {
    const inAWeek = addDays(clock, 7);
    return einsatzplanung.filter(e => {
      const s = e.fields.einsatz_start;
      if (!s) return false;
      const d = parseISO(s);
      return !isBefore(d, startOfDay(clock)) && isBefore(d, inAWeek);
    });
  }, [einsatzplanung, clock]);

  // Aktive Einsätze (in_durchfuehrung)
  const aktiveEinsaetze = useMemo(() =>
    einsatzplanung.filter(e => lookupKey(e.fields.status) === 'in_durchfuehrung'),
    [einsatzplanung]
  );

  // Fahrzeuge im Einsatz heute
  const fahrzeugeHeuteIds = useMemo(() => {
    const ids = new Set<string>();
    for (const e of heutigeEinsaetze) {
      const id = extractRecordId(e.fields.fahrzeug);
      if (id) ids.add(id);
    }
    return ids;
  }, [heutigeEinsaetze]);

  // Nicht-bestanden Eichprotokolle (Mängel)
  const maengel = useMemo(() =>
    crud.enriched.eichprotokoll.filter(e =>
      lookupKey(e.fields.eichergebnis) === 'nicht_bestanden' ||
      lookupKey(e.fields.eichergebnis) === 'bedingt_bestanden'
    ),
    [crud.enriched.eichprotokoll]
  );

  // ── Workflow helpers ─────────────────────────────────────────────────────
  const advanceEinsatz = async (rec: typeof einsatzplanung[0]) => {
    const prev = [...einsatzplanung];
    const newStatus = lookupOption('einsatzplanung', 'status', 'bestaetigt');
    setEinsatzplanung(prev.map(e =>
      e.record_id === rec.record_id
        ? { ...e, fields: { ...e.fields, status: newStatus } }
        : e
    ));
    const title = rec.fields.einsatztitel ?? tx('Einsatz');
    undoToast(tx`${title} — bestätigt`, async () => {
      setEinsatzplanung(prev);
      await LivingAppsService.updateEinsatzplanungEntry(rec.record_id, { status: 'anfrage_eingegangen' });
    });
    try {
      await LivingAppsService.updateEinsatzplanungEntry(rec.record_id, { status: 'bestaetigt' });
    } catch {
      setEinsatzplanung(prev);
      fetchAll();
    }
  };

  const advanceEinsatzToInProgress = async (rec: typeof einsatzplanung[0]) => {
    const prev = [...einsatzplanung];
    const newStatus = lookupOption('einsatzplanung', 'status', 'in_durchfuehrung');
    setEinsatzplanung(prev.map(e =>
      e.record_id === rec.record_id
        ? { ...e, fields: { ...e.fields, status: newStatus } }
        : e
    ));
    const title = rec.fields.einsatztitel ?? tx('Einsatz');
    undoToast(tx`${title} — gestartet`, async () => {
      setEinsatzplanung(prev);
      await LivingAppsService.updateEinsatzplanungEntry(rec.record_id, { status: 'bestaetigt' });
    });
    try {
      await LivingAppsService.updateEinsatzplanungEntry(rec.record_id, { status: 'in_durchfuehrung' });
    } catch {
      setEinsatzplanung(prev);
      fetchAll();
    }
  };

  const abschliessenEinsatz = async (rec: typeof einsatzplanung[0]) => {
    const prev = [...einsatzplanung];
    const newStatus = lookupOption('einsatzplanung', 'status', 'abgeschlossen');
    setEinsatzplanung(prev.map(e =>
      e.record_id === rec.record_id
        ? { ...e, fields: { ...e.fields, status: newStatus } }
        : e
    ));
    const title = rec.fields.einsatztitel ?? tx('Einsatz');
    undoToast(tx`${title} — abgeschlossen`, async () => {
      setEinsatzplanung(prev);
      await LivingAppsService.updateEinsatzplanungEntry(rec.record_id, { status: 'in_durchfuehrung' });
    });
    try {
      await LivingAppsService.updateEinsatzplanungEntry(rec.record_id, { status: 'abgeschlossen' });
    } catch {
      setEinsatzplanung(prev);
      fetchAll();
    }
  };

  // ── Calendar events ──────────────────────────────────────────────────────
  const filteredEinsatzplanung = useMemo(() => {
    if (!statusFilter) return einsatzplanung;
    return einsatzplanung.filter(e => lookupKey(e.fields.status) === statusFilter);
  }, [einsatzplanung, statusFilter]);

  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return filteredEinsatzplanung.flatMap(e => {
      const start = e.fields.einsatz_start;
      const end = e.fields.einsatz_ende;
      if (!start) return [];
      const status = lookupKey(e.fields.status);
      let tone: CalendarTone = 'default';
      if (status === 'bestaetigt') tone = 'primary';
      if (status === 'in_durchfuehrung') tone = 'success';
      if (status === 'abgeschlossen') tone = 'default';
      if (status === 'anfrage_eingegangen' || status === 'geplant') tone = 'warning';
      if (status === 'abgesagt') tone = 'destructive';

      const fahrzeugId = extractRecordId(e.fields.fahrzeug);
      const fahrzeug = fahrzeugId ? fahrzeugverwaltung.find(f => f.record_id === fahrzeugId) : null;
      const subtitle = [
        fahrzeug?.fields.kennzeichen,
        e.fields.ort_ort,
      ].filter(Boolean).join(' · ');

      return [{
        id: `einsatzplanung:${e.record_id}`,
        title: e.fields.einsatztitel ?? tx('Einsatz'),
        subtitle,
        start,
        end: end ?? start,
        tone,
      }];
    });
  }, [filteredEinsatzplanung, fahrzeugverwaltung]);

  // ── Context line ─────────────────────────────────────────────────────────
  const contextLine = useMemo(() => {
    if (aktiveEinsaetze.length > 0) {
      const orte = aktiveEinsaetze
        .map(e => e.fields.ort_ort)
        .filter(Boolean) as string[];
      return orte.length > 0
        ? tx`${aktiveEinsaetze.length} Einsatz läuft gerade — ${namen(orte)}`
        : tx`${aktiveEinsaetze.length} Einsatz aktuell in Durchführung`;
    }
    if (heutigeEinsaetze.length > 0) {
      const orte = heutigeEinsaetze
        .map(e => e.fields.ort_ort)
        .filter(Boolean) as string[];
      return orte.length > 0
        ? tx`${heutigeEinsaetze.length} Einsatz heute — ${namen(orte)}`
        : tx`${heutigeEinsaetze.length} Einsatz heute geplant`;
    }
    if (offeneTerminwuensche.length > 0) {
      const firmen = offeneTerminwuensche
        .map(t => t.fields.kunde_firmenname)
        .filter(Boolean) as string[];
      return tx`${offeneTerminwuensche.length} unbearbeitete Terminanfragen — ${namen(firmen)}`;
    }
    return tx('Keine offenen Einsätze — alles im Plan.');
  }, [aktiveEinsaetze, heutigeEinsaetze, offeneTerminwuensche]);

  // ── Hero: offene Terminwünsche ───────────────────────────────────────────
  const heroContent = offeneTerminwuensche.length > 0 && (
    <HeroBanner
      icon={<IconCalendarPlus size={18} />}
      action={{
        label: tx('Einsatz einplanen'),
        onClick: () => {
          const first = offeneTerminwuensche[0];
          crud.einsatzplanung.openCreate({ terminwunsch: first.record_id });
        },
      }}
    >
      <b>{namen(offeneTerminwuensche.map(t => t.fields.kunde_firmenname ?? ''))}</b>
      {' '}{offeneTerminwuensche.length === 1
        ? tx('hat einen Terminwunsch — noch nicht eingeplant.')
        : tx`hat ${offeneTerminwuensche.length} Terminwünsche — noch nicht eingeplant.`}
    </HeroBanner>
  );

  // ── WorkList: heute fällige Einsätze ─────────────────────────────────────
  const naechsteEinsaetze = useMemo(() => {
    const inAWeek = addDays(clock, 7);
    return einsatzplanung
      .filter(e => {
        const s = e.fields.einsatz_start;
        if (!s) return false;
        const d = parseISO(s);
        const status = lookupKey(e.fields.status);
        return !isBefore(d, startOfDay(clock)) && isBefore(d, inAWeek)
          && status !== 'abgeschlossen' && status !== 'abgesagt';
      })
      .sort((a, b) => (a.fields.einsatz_start ?? '').localeCompare(b.fields.einsatz_start ?? ''))
      .slice(0, 8);
  }, [einsatzplanung, clock]);

  // ── WorkList: offene Terminwünsche (detail) ──────────────────────────────
  const terminwunschItems = useMemo(() =>
    offeneTerminwuensche.slice(0, 6).map(t => {
      const wunsch = t.fields.wunschdatum;
      const ort = [t.fields.einsatzort_ort, t.fields.einsatzort_plz].filter(Boolean).join(', ');
      return {
        id: t.record_id,
        title: t.fields.kunde_firmenname ?? tx('Unbekannte Firma'),
        secondLine: (
          <span className="text-muted-foreground text-sm">
            {t.fields.waagenart?.label ?? ''}
            {wunsch && <> · <span className="text-amber-600 font-medium">{formatDateTime(wunsch)}</span></>}
            {ort && <> · {ort}</>}
          </span>
        ),
        action: {
          label: tx('Einplanen'),
          onClick: () => crud.einsatzplanung.openCreate({ terminwunsch: t.record_id }),
        },
      };
    }),
    [offeneTerminwuensche]
  );

  const einsatzItems = useMemo(() =>
    naechsteEinsaetze.map(e => {
      const start = e.fields.einsatz_start;
      const status = lookupKey(e.fields.status);
      const statusLabel = e.fields.status?.label ?? '';
      const isHeute = start && start.startsWith(todayKey);
      const fahrzeugId = extractRecordId(e.fields.fahrzeug);
      const fahrzeug = fahrzeugId ? fahrzeugverwaltung.find(f => f.record_id === fahrzeugId) : null;
      const kz = fahrzeug?.fields.kennzeichen ?? '';
      return {
        id: e.record_id,
        title: e.fields.einsatztitel ?? tx('Einsatz'),
        secondLine: (
          <span className="text-sm">
            <span className={
              status === 'in_durchfuehrung' ? 'font-medium text-emerald-600' :
              status === 'bestaetigt' ? 'font-medium text-blue-600' :
              'text-amber-600 font-medium'
            }>{statusLabel}</span>
            {start && <span className="text-muted-foreground"> · {isHeute ? tx('Heute') : ''} {format(parseISO(start), 'EEE HH:mm', { locale: dateFnsLocale() })}</span>}
            {kz && <span className="text-muted-foreground"> · {kz}</span>}
          </span>
        ),
        action: status === 'anfrage_eingegangen' || status === 'geplant'
          ? { label: tx('Bestätigen'), onClick: () => advanceEinsatz(e) }
          : status === 'bestaetigt'
            ? { label: tx('Starten'), onClick: () => advanceEinsatzToInProgress(e) }
            : status === 'in_durchfuehrung'
              ? { label: tx('Abschließen'), onClick: () => abschliessenEinsatz(e) }
              : undefined,
      };
    }),
    [naechsteEinsaetze, fahrzeugverwaltung, todayKey]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{gruss(clock)}</h1>
        <p className="text-muted-foreground mt-1">{contextLine}</p>
      </div>

      <DashboardGrid
        variant="wide"
        hero={heroContent}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Heute')}
              value={heutigeEinsaetze.length}
              icon={<IconTruck size={16} className="shrink-0" />}
              tone={heutigeEinsaetze.length > 0 ? 'primary' : 'default'}
              onClick={() => setStatusFilter(null)}
            />
            <StatStripItem
              title={tx('Laufend')}
              value={aktiveEinsaetze.length}
              icon={<IconCheckbox size={16} className="shrink-0" />}
              tone={aktiveEinsaetze.length > 0 ? 'success' : 'default'}
              onClick={() => setStatusFilter(f => f === 'in_durchfuehrung' ? null : 'in_durchfuehrung')}
              active={statusFilter === 'in_durchfuehrung'}
            />
            <StatStripItem
              title={tx('Offen')}
              value={offeneTerminwuensche.length}
              icon={<IconCalendarPlus size={16} className="shrink-0" />}
              tone={offeneTerminwuensche.length > 0 ? 'warning' : 'default'}
            />
            <StatStripItem
              title={tx('Fahrzeuge heute')}
              value={fahrzeugeHeuteIds.size}
              icon={<IconBuildingFactory2 size={16} className="shrink-0" />}
              tone="default"
            />
            <StatStripItem
              title={tx('Mängel')}
              value={maengel.length}
              icon={<IconAlertTriangle size={16} className="shrink-0" />}
              tone={maengel.length > 0 ? 'destructive' : 'default'}
              onClick={() => maengel.length > 0 ? crud.eichprotokoll.openDetail(maengel[0]) : undefined}
            />
          </StatStrip>
        }
        primary={
          <CalendarWidget
            events={calendarEvents}
            defaultView="week"
            weekDays={5}
            onEventClick={(ev) => {
              const id = ev.id.split(':')[1] ?? '';
              const rec = einsatzplanung.find(e => e.record_id === id);
              if (rec) crud.einsatzplanung.openDetail(rec);
            }}
            onEventDrop={async (eventId, newStart, newEnd) => {
              const id = eventId.split(':')[1] ?? '';
              const rec = einsatzplanung.find(e => e.record_id === id);
              if (!rec) return;
              const prevEinsatzplanung = [...einsatzplanung];
              const prevStart = rec.fields.einsatz_start;
              const prevEnd = rec.fields.einsatz_ende;
              const updatedStart = format(newStart, "yyyy-MM-dd'T'HH:mm");
              const updatedEnd = newEnd ? format(newEnd, "yyyy-MM-dd'T'HH:mm") : updatedStart;
              setEinsatzplanung(prevEinsatzplanung.map(e =>
                e.record_id === id
                  ? { ...e, fields: { ...e.fields, einsatz_start: updatedStart, einsatz_ende: updatedEnd } }
                  : e
              ));
              const title = rec.fields.einsatztitel ?? tx('Einsatz');
              undoToast(tx`${title} — verschoben`, async () => {
                setEinsatzplanung(prevEinsatzplanung);
                await LivingAppsService.updateEinsatzplanungEntry(id, {
                  einsatz_start: prevStart,
                  einsatz_ende: prevEnd,
                });
              });
              try {
                await LivingAppsService.updateEinsatzplanungEntry(id, {
                  einsatz_start: updatedStart,
                  einsatz_ende: updatedEnd,
                });
              } catch {
                setEinsatzplanung(prevEinsatzplanung);
                fetchAll();
              }
            }}
            onEventResize={async (eventId, newStart, newEnd) => {
              const id = eventId.split(':')[1] ?? '';
              const rec = einsatzplanung.find(e => e.record_id === id);
              if (!rec) return;
              const prevEinsatzplanung = [...einsatzplanung];
              const prevStart = rec.fields.einsatz_start;
              const prevEnd = rec.fields.einsatz_ende;
              const updatedStart = format(newStart, "yyyy-MM-dd'T'HH:mm");
              const updatedEnd = newEnd ? format(newEnd, "yyyy-MM-dd'T'HH:mm") : updatedStart;
              setEinsatzplanung(prevEinsatzplanung.map(e =>
                e.record_id === id
                  ? { ...e, fields: { ...e.fields, einsatz_start: updatedStart, einsatz_ende: updatedEnd } }
                  : e
              ));
              const title = rec.fields.einsatztitel ?? tx('Einsatz');
              undoToast(tx`${title} — Dauer angepasst`, async () => {
                setEinsatzplanung(prevEinsatzplanung);
                await LivingAppsService.updateEinsatzplanungEntry(id, {
                  einsatz_start: prevStart,
                  einsatz_ende: prevEnd,
                });
              });
              try {
                await LivingAppsService.updateEinsatzplanungEntry(id, {
                  einsatz_start: updatedStart,
                  einsatz_ende: updatedEnd,
                });
              } catch {
                setEinsatzplanung(prevEinsatzplanung);
                fetchAll();
              }
            }}
            onRangeCreate={(start, end) => {
              const startStr = format(start, "yyyy-MM-dd'T'HH:mm");
              const endStr = format(end, "yyyy-MM-dd'T'HH:mm");
              crud.einsatzplanung.openCreate({
                einsatz_start: startStr,
                einsatz_ende: endStr,
                status: 'geplant',
              });
            }}
            onEmptyClick={(date) => {
              const startStr = format(date, "yyyy-MM-dd'T'HH:mm");
              crud.einsatzplanung.openCreate({
                einsatz_start: startStr,
                status: 'geplant',
              });
            }}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Terminanfragen')}
              items={terminwunschItems}
              onItemClick={(id) => {
                const rec = terminwunsch.find(t => t.record_id === id);
                if (rec) crud.terminwunsch.openDetail(rec);
              }}
              empty={{
                text: tx('Keine offenen Terminanfragen.'),
                action: {
                  label: tx('Neue Anfrage'),
                  onClick: () => crud.terminwunsch.openCreate({}),
                },
              }}
            />
            <WorkList
              title={tx('Diese Woche')}
              items={einsatzItems}
              onItemClick={(id) => {
                const rec = einsatzplanung.find(e => e.record_id === id);
                if (rec) crud.einsatzplanung.openDetail(rec);
              }}
              empty={{
                text: tx('Keine Einsätze diese Woche.'),
                action: {
                  label: tx('Einsatz planen'),
                  onClick: () => crud.einsatzplanung.openCreate({ status: 'geplant' }),
                },
              }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
