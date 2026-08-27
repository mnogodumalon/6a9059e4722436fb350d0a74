/**
 * Eichprotokoll erstellen — 4-Schritt-Wizard.
 * Steps: 1) Einsatz wählen → 2) Kunde & Eichprüfer festlegen → 3) Waagen-Details → 4) Prüfergebnis → 5) Prüfen & anlegen.
 * Reads: einsatzplanung, kundenverwaltung, mitarbeiterverwaltung. Writes: eichprotokoll (createEichprotokollEntry); Side-effect: updateEinsatzplanungEntry (status → abgeschlossen).
 * Composes: IntentWizardShell, EntitySelectStep, ChoiceGroup, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { IntentWizardShell, type WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ChoiceGroup } from '@/components/blocks/ChoiceGroup';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { useStepForm, useJourneySubmit } from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichEinsatzplanung } from '@/lib/enrich';
import { formatDate } from '@/lib/formatters';
import { LivingAppsService } from '@/services/livingAppsService';
import { LOOKUP_OPTIONS } from '@/types/app';
import { tx } from '@/i18n';
import { DatePicker } from '@/components/DatePicker';
import { IconClipboardCheck, IconScale, IconUsers, IconCalendarEvent } from '@tabler/icons-react';

const ELIGIBLE_STATUS = new Set(['bestaetigt', 'in_durchfuehrung', 'abgeschlossen']);

export default function EichprotokollErstellenPage() {
  const STEPS: WizardStep[] = [
  { label: tx('Einsatz') },
  { label: tx('Kunde & Prüfer') },
  { label: tx('Waage') },
  { label: tx('Ergebnis') },
  { label: tx('Prüfen') },
];

  const {
    einsatzplanung,
    kundenverwaltung,
    mitarbeiterverwaltung,
    terminwunschMap,
    mitarbeiterverwaltungMap,
    fahrzeugverwaltungMap,
    loading,
    error,
    fetchAll,
  } = useDashboardData();

  const [step, setStep] = useState(1);

  const enrichedEinsaetze = enrichEinsatzplanung(einsatzplanung, {
    terminwunschMap,
    mitarbeiterverwaltungMap,
    fahrzeugverwaltungMap,
  });

  const eligibleEinsaetze = enrichedEinsaetze.filter(
    e => ELIGIBLE_STATUS.has(e.fields.status?.key ?? '')
  );

  const eichprueferOptions = mitarbeiterverwaltung.filter(m =>
    m.fields.rolle?.some(r => r.key === 'eichprueefer')
  );

  // State for multi-select Eichprüfer
  const [selectedEichprueferIds, setSelectedEichprueferIds] = useState<string[]>([]);

  const protokoll = useStepForm('eichprotokoll', {
    steps: {
      einsatz: 1,
      kunde: 2,
      eichprueferinnen: 2,
      protokollnummer: 3,
      eichdatum: 3,
      waagen_bezeichnung: 3,
      waagen_typ: 3,
      waagen_hersteller_protokoll: 3,
      seriennummer: 3,
      nennlast: 3,
      eichklasse: 3,
      pruefgewichte: 3,
      eichergebnis: 4,
      maengel_bemerkungen: 4,
      naechste_eichung_faellig: 4,
    },
  });

  const submit = useJourneySubmit(
    servicePort,
    [
      {
        key: 'protokoll',
        entity: 'eichprotokoll',
        form: protokoll,
        primary: true,
        run: async ({ port }) => {
          const einsatzId = protokoll.get('einsatz') as string | undefined;
          const kundeId = protokoll.get('kunde') as string | undefined;
          const eichergebnis = protokoll.get('eichergebnis') as string | undefined;

          const payload: Record<string, unknown> = {
            protokollnummer: protokoll.get('protokollnummer'),
            eichdatum: protokoll.get('eichdatum'),
            einsatz: einsatzId,
            kunde: kundeId,
            eichprueferinnen: selectedEichprueferIds,
            waagen_bezeichnung: protokoll.get('waagen_bezeichnung'),
            waagen_typ: protokoll.get('waagen_typ'),
            waagen_hersteller_protokoll: protokoll.get('waagen_hersteller_protokoll'),
            seriennummer: protokoll.get('seriennummer'),
            nennlast: protokoll.get('nennlast') ? Number(protokoll.get('nennlast')) : undefined,
            eichklasse: protokoll.get('eichklasse'),
            pruefgewichte: protokoll.get('pruefgewichte'),
            eichergebnis,
            maengel_bemerkungen: protokoll.get('maengel_bemerkungen'),
            naechste_eichung_faellig: protokoll.get('naechste_eichung_faellig'),
          };

          const result = await port.create('eichprotokoll', payload);

          // Side-effect: mark einsatz as abgeschlossen when bestanden or bedingt_bestanden
          if (
            einsatzId &&
            (eichergebnis === 'bestanden' || eichergebnis === 'bedingt_bestanden')
          ) {
            await LivingAppsService.updateEinsatzplanungEntry(einsatzId, {
              status: 'abgeschlossen',
            });
          }

          return result;
        },
      },
    ],
    { draftKey: 'eichprotokoll-erstellen' }
  );

  const restart = () => {
    submit.reset();
    protokoll.reset();
    setSelectedEichprueferIds([]);
    setStep(1);
  };

  const waagen_typ_options = LOOKUP_OPTIONS['eichprotokoll']?.['waagen_typ'] ?? [];
  const eichklasse_options = LOOKUP_OPTIONS['eichprotokoll']?.['eichklasse'] ?? [];
  const eichergebnis_options = LOOKUP_OPTIONS['eichprotokoll']?.['eichergebnis'] ?? [];

  return (
    <IntentWizardShell
      title={tx('Eichprotokoll erstellen')}
      steps={STEPS}
      currentStep={step}
      onStepChange={setStep}
      loading={loading}
      error={error}
      onRetry={fetchAll}
      forms={[protokoll]}
      draftKey="eichprotokoll-erstellen"
      intro={{
        description: tx('Eichdaten nach einem Einsatz erfassen und das Protokoll anlegen.'),
        needs: [
          tx('Abgeschlossener oder laufender Einsatz'),
          tx('Protokollnummer und Waagendetails'),
          tx('Prüfergebnis'),
        ],
      }}
    >
      {/* Schritt 1 — Einsatz wählen */}
      {step === 1 && (
        <EntitySelectStep
          items={eligibleEinsaetze.map(e => ({
            id: e.record_id,
            title: e.fields.einsatztitel ?? e.record_id,
            subtitle: e.fields.einsatz_start ? formatDate(e.fields.einsatz_start) : undefined,
            status: e.fields.status
              ? { key: e.fields.status.key, label: e.fields.status.label }
              : undefined,
            stats: [
              { label: tx('Mitarbeiter'), value: e.mitarbeiterName || '—' },
              { label: tx('Fahrzeug'), value: e.fahrzeugName || '—' },
            ],
            icon: <IconCalendarEvent size={20} stroke={1.5} />,
          }))}
          selectedId={protokoll.get('einsatz') as string | undefined}
          onSelect={id => {
            const found = eligibleEinsaetze.find(e => e.record_id === id);
            protokoll.set('einsatz', id, found?.fields.einsatztitel ?? id);
            setStep(2);
          }}
          searchPlaceholder={tx('Einsatz suchen…')}
          emptyText={tx('Keine bestätigten oder laufenden Einsätze vorhanden.')}
          emptyIcon={<IconCalendarEvent size={48} stroke={1.5} />}
        />
      )}

      {/* Schritt 2 — Kunde & Eichprüfer */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Kunde wählen */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-2">{tx('Kunde')}</h3>
            <EntitySelectStep
              items={kundenverwaltung.map(k => ({
                id: k.record_id,
                title: k.fields.firmenname ?? (`${k.fields.ansprechpartner_vorname ?? ''} ${k.fields.ansprechpartner_nachname ?? ''}`.trim() || k.record_id),
                subtitle: k.fields.ort,
                stats: k.fields.telefon ? [{ label: tx('Telefon'), value: k.fields.telefon }] : [],
              }))}
              selectedId={protokoll.get('kunde') as string | undefined}
              onSelect={id => {
                const found = kundenverwaltung.find(k => k.record_id === id);
                protokoll.set('kunde', id, found?.fields.firmenname ?? id);
              }}
              searchPlaceholder={tx('Kunde suchen…')}
              emptyText={tx('Keine Kunden vorhanden.')}
            />
          </div>

          {/* Eichprüfer wählen (Mehrfachauswahl) */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-2">{tx('Eichprüfer')}</h3>
            <p className="text-xs text-muted-foreground mb-3">{tx('Mehrere Prüfer auswählbar — tippe auf einen Namen, um ihn hinzuzufügen oder zu entfernen.')}</p>
            <div className="flex flex-wrap gap-2">
              {eichprueferOptions.map(m => {
                const fullName = `${m.fields.mitarbeiter_vorname ?? ''} ${m.fields.mitarbeiter_nachname ?? ''}`.trim();
                const isSelected = selectedEichprueferIds.includes(m.record_id);
                return (
                  <button
                    key={m.record_id}
                    type="button"
                    onClick={() => {
                      const next = isSelected
                        ? selectedEichprueferIds.filter(id => id !== m.record_id)
                        : [...selectedEichprueferIds, m.record_id];
                      setSelectedEichprueferIds(next);
                      protokoll.set(
                        'eichprueferinnen',
                        next,
                        next
                          .map(id => {
                            const f = eichprueferOptions.find(x => x.record_id === id);
                            return f
                              ? `${f.fields.mitarbeiter_vorname ?? ''} ${f.fields.mitarbeiter_nachname ?? ''}`.trim()
                              : id;
                          })
                          .join(', ')
                      );
                    }}
                    className={`px-3 py-2 rounded-xl border text-sm transition-colors ${
                      isSelected
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-foreground border-border hover:bg-secondary'
                    }`}
                  >
                    <IconUsers size={14} className="inline mr-1 shrink-0" />
                    {fullName || m.record_id}
                  </button>
                );
              })}
              {eichprueferOptions.length === 0 && (
                <p className="text-sm text-muted-foreground">{tx('Keine Eichprüfer in der Mitarbeiterverwaltung eingetragen.')}</p>
              )}
            </div>
          </div>

          <StepNav
            onBack={() => setStep(1)}
            onNext={() => {
              if (!protokoll.get('kunde')) return false;
              if (selectedEichprueferIds.length === 0) return false;
              setStep(3);
              return true;
            }}
            nextStepLabel={tx('Waagen-Details')}
          />
        </div>
      )}

      {/* Schritt 3 — Waagen-Details */}
      {step === 3 && (
        protokoll.get('kunde') ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('protokollnummer')}>
                  {tx('Protokollnummer')} <span className="text-destructive">*</span>
                </label>
                <Input {...protokoll.field('protokollnummer')} placeholder={tx('z. B. PROT-2026-001')} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('eichdatum')}>
                  {tx('Eichdatum')} <span className="text-destructive">*</span>
                </label>
                <DatePicker {...protokoll.date('eichdatum')} />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('waagen_bezeichnung')}>
                {tx('Waagenbezeichnung')} <span className="text-destructive">*</span>
              </label>
              <Input {...protokoll.field('waagen_bezeichnung')} placeholder={tx('z. B. Fahrzeugwaage Nord')} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{tx('Waagen-Typ')} <span className="text-destructive">*</span></label>
              <ChoiceGroup {...protokoll.choice('waagen_typ')} options={waagen_typ_options} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('waagen_hersteller_protokoll')}>
                  {tx('Hersteller')}
                </label>
                <Input {...protokoll.field('waagen_hersteller_protokoll')} placeholder={tx('z. B. Mettler-Toledo')} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('seriennummer')}>
                  {tx('Seriennummer')} <span className="text-destructive">*</span>
                </label>
                <Input {...protokoll.field('seriennummer')} placeholder={tx('z. B. SN-20241234')} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('nennlast')}>
                  {tx('Nennlast (kg)')} <span className="text-destructive">*</span>
                </label>
                <Input {...protokoll.number('nennlast')} placeholder={tx('z. B. 60000')} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('pruefgewichte')}>
                  {tx('Prüfgewichte')}
                </label>
                <Input {...protokoll.field('pruefgewichte')} placeholder={tx('z. B. 500 kg, 1000 kg')} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{tx('Eichklasse')} <span className="text-destructive">*</span></label>
              <ChoiceGroup {...protokoll.choice('eichklasse')} options={eichklasse_options} />
            </div>

            <StepNav
              onBack={() => setStep(2)}
              onNext={() =>
                protokoll.validate([
                  'protokollnummer',
                  'eichdatum',
                  'waagen_bezeichnung',
                  'waagen_typ',
                  'seriennummer',
                  'nennlast',
                  'eichklasse',
                ])
              }
              nextStepLabel={tx('Prüfergebnis')}
            />
          </div>
        ) : (
          <StepNav onBack={() => setStep(2)} nextDisabled>
            <p className="text-sm text-muted-foreground">{tx('Bitte zuerst Kunde und Eichprüfer in Schritt 2 wählen.')}</p>
          </StepNav>
        )
      )}

      {/* Schritt 4 — Prüfergebnis */}
      {step === 4 && (
        protokoll.get('einsatz') ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {tx('Eichergebnis')} <span className="text-destructive">*</span>
              </label>
              <ChoiceGroup {...protokoll.choice('eichergebnis')} options={eichergebnis_options} />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('maengel_bemerkungen')}>
                {tx('Mängel / Bemerkungen')}
              </label>
              <Textarea
                {...protokoll.field('maengel_bemerkungen')}
                rows={4}
                placeholder={tx('Festgestellte Mängel oder Anmerkungen zum Eichergebnis…')}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground" htmlFor={protokoll.fieldId('naechste_eichung_faellig')}>
                {tx('Nächste Eichung fällig')}
              </label>
              <DatePicker {...protokoll.date('naechste_eichung_faellig')} />
            </div>

            <StepNav
              onBack={() => setStep(3)}
              onNext={() => protokoll.validate(['eichergebnis'])}
              nextStepLabel={tx('Prüfen & anlegen')}
            />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            <p className="text-sm text-muted-foreground">{tx('Bitte zuerst einen Einsatz in Schritt 1 wählen.')}</p>
          </StepNav>
        )
      )}

      {/* Schritt 5 — Zusammenfassung */}
      {step === 5 && !submit.done && (
        <SummaryStep
          forms={[protokoll]}
          submit={submit}
          whatHappensNext={tx('Das Eichprotokoll wird angelegt. Bei erfolgreichem Ergebnis wird der Einsatz automatisch als abgeschlossen markiert.')}
          confirmLabel={tx('Protokoll anlegen')}
        />
      )}

      {/* Erfolgsanzeige */}
      {submit.result && (
        <SuccessStep
          result={submit.result}
          forms={[protokoll]}
          title={tx('Eichprotokoll angelegt')}
          whatHappensNext={tx('Das Protokoll ist gespeichert. Bei bestandener Eichung wurde der Einsatz als abgeschlossen markiert.')}
          next={[
            {
              label: tx('Weiteres Protokoll erstellen'),
              onClick: restart,
            },
            {
              label: tx('Zum Dashboard'),
              href: '#/',
            },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
