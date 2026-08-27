/**
 * Einsatz planen — 4-Schritt-Wizard.
 * Steps: 1) Terminwunsch wählen → 2) Einsatz-Details erfassen → 3) Fahrzeug wählen → 4) Mitarbeiter zuordnen → 5) Prüfen & anlegen.
 * Reads: terminwunsch, fahrzeugverwaltung, mitarbeiterverwaltung, einsatzplanung (für Belegung).
 * Writes: einsatzplanung (createEinsatzplanungEntry).
 * Composes: IntentWizardShell, EntitySelectStep, AvailabilityRangePicker, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { IntentWizardShell, type WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { AvailabilityRangePicker } from '@/components/blocks/AvailabilityRangePicker';
import { DatePicker } from '@/components/DatePicker';
import { useStepForm, useJourneySubmit, occupancyFor } from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { useDashboardData } from '@/hooks/useDashboardData';
import { tx } from '@/i18n';
import { formatDate } from '@/lib/formatters';
import { IconTruck, IconUsers, IconAlertTriangle } from '@tabler/icons-react';

const DRAFT_KEY = 'einsatz-planen';

export default function EinsatzPlanenPage() {
  const STEPS: WizardStep[] = [
  { label: tx('Terminwunsch') },
  { label: tx('Einsatz-Details') },
  { label: tx('Fahrzeug') },
  { label: tx('Mitarbeiter') },
  { label: tx('Prüfen') },
];

  const { terminwunsch, fahrzeugverwaltung, mitarbeiterverwaltung, einsatzplanung, loading, error, fetchAll } = useDashboardData();
  const [step, setStep] = useState(1);

  // Selected Terminwunsch record (for pre-filling)
  const [selectedTw, setSelectedTw] = useState<typeof terminwunsch[number] | null>(null);

  // Selected Mitarbeiter ids (multi-select)
  const [selectedMitarbeiterIds, setSelectedMitarbeiterIds] = useState<string[]>([]);
  // ArbZG-Konformität
  const [arbzgBestaetigt, setArbzgBestaetigt] = useState(false);

  // Form: Terminwunsch-Auswahl (step 1) — speichert nur den Link
  const twForm = useStepForm('terminwunsch', {
    steps: { terminwunsch_ref: 1 },
    fields: ['terminwunsch_ref'],
  });

  // Form: Einsatz-Details (step 2)
  const einsatzForm = useStepForm('einsatzplanung', {
    steps: {
      einsatztitel: 2,
      einsatz_start: 2,
      einsatz_ende: 2,
      ort_strasse: 2,
      ort_hausnummer: 2,
      ort_plz: 2,
      ort_ort: 2,
      routen_position: 2,
      geschaetzte_fahrtzeit: 2,
      geschaetzte_einsatzdauer: 2,
      fahrzeug: 3,
      mitarbeiter: 4,
      arbeitszeit_konform: 4,
    },
    fields: [
      'einsatztitel', 'einsatz_start', 'einsatz_ende',
      'ort_strasse', 'ort_hausnummer', 'ort_plz', 'ort_ort',
      'routen_position', 'geschaetzte_fahrtzeit', 'geschaetzte_einsatzdauer',
      'fahrzeug', 'mitarbeiter', 'arbeitszeit_konform',
    ],
  });

  // Occupancy für gewähltes Fahrzeug (aus einsatzplanung-Records)
  const selectedFahrzeugId = einsatzForm.get('fahrzeug') as string | undefined;
  const blocked = occupancyFor('einsatzplanung', einsatzplanung, {
    resource: selectedFahrzeugId ?? null,
  });

  const einsatzStart = einsatzForm.get('einsatz_start') as string | null | undefined;
  const einsatzEnde = einsatzForm.get('einsatz_ende') as string | null | undefined;

  const submit = useJourneySubmit(
    servicePort,
    [
      {
        key: 'einsatz',
        entity: 'einsatzplanung',
        form: einsatzForm,
        primary: true,
        values: (_ctx) => {
          const twId = twForm.get('terminwunsch_ref') as string | undefined;
          const mitIds = selectedMitarbeiterIds;
          return {
            status: 'geplant',
            terminwunsch: twId ?? undefined,
            mitarbeiter: mitIds.length > 0 ? mitIds : undefined,
            arbeitszeit_konform: arbzgBestaetigt,
          };
        },
      },
    ],
    { draftKey: DRAFT_KEY },
  );

  const restart = () => {
    submit.reset();
    twForm.reset();
    einsatzForm.reset();
    setSelectedTw(null);
    setSelectedMitarbeiterIds([]);
    setArbzgBestaetigt(false);
    setStep(1);
  };

  // Pre-fill Einsatz-Details aus dem gewählten Terminwunsch
  const handleTerminwunschSelect = (id: string) => {
    const tw = terminwunsch.find(t => t.record_id === id);
    if (!tw) return;
    setSelectedTw(tw);
    twForm.set('terminwunsch_ref', id, tw.fields.kunde_firmenname ?? id);

    const titel = [tw.fields.kunde_firmenname, tw.fields.einsatzort_ort].filter(Boolean).join(' – ');
    einsatzForm.set('einsatztitel', titel);
    if (tw.fields.wunschdatum) einsatzForm.set('einsatz_start', tw.fields.wunschdatum);
    if (tw.fields.einsatzort_strasse) einsatzForm.set('ort_strasse', tw.fields.einsatzort_strasse);
    if (tw.fields.einsatzort_hausnummer) einsatzForm.set('ort_hausnummer', tw.fields.einsatzort_hausnummer);
    if (tw.fields.einsatzort_plz) einsatzForm.set('ort_plz', tw.fields.einsatzort_plz);
    if (tw.fields.einsatzort_ort) einsatzForm.set('ort_ort', tw.fields.einsatzort_ort);

    setStep(2);
  };

  return (
    <IntentWizardShell
      title={tx('Einsatz planen')}
      steps={STEPS}
      currentStep={step}
      onStepChange={setStep}
      loading={loading}
      error={error}
      onRetry={fetchAll}
      forms={[einsatzForm]}
      draftKey={DRAFT_KEY}
      intro={{
        description: tx('Terminwunsch in geplanten Einsatz umwandeln, Fahrzeug und Mitarbeiter zuordnen.'),
        needs: [tx('Offener Terminwunsch'), tx('Verfügbares Fahrzeug'), tx('Einsatzzeit')],
      }}
    >
      {/* Schritt 1: Terminwunsch wählen */}
      {step === 1 && (
        <EntitySelectStep
          items={terminwunsch.map(tw => ({
            id: tw.record_id,
            title: tw.fields.kunde_firmenname ?? tx('Unbekannter Kunde'),
            subtitle: tw.fields.einsatzort_ort,
            stats: [
              { label: tx('Wunschdatum'), value: tw.fields.wunschdatum ? formatDate(tw.fields.wunschdatum) : '—' },
              { label: tx('Waagenart'), value: tw.fields.waagenart?.label ?? '—' },
            ],
          }))}
          onSelect={handleTerminwunschSelect}
          selectedId={twForm.get('terminwunsch_ref') as string | null}
          searchPlaceholder={tx('Firma oder Ort suchen …')}
          emptyText={tx('Keine offenen Terminwünsche gefunden.')}
          emptyIcon={<IconTruck size={48} className="text-muted-foreground" />}
        />
      )}

      {/* Schritt 2: Einsatz-Details */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor={einsatzForm.fieldId('einsatztitel')}>{tx('Einsatztitel')}</Label>
            <Input {...einsatzForm.field('einsatztitel')} placeholder={tx('z. B. Meier GmbH – Berlin')} />
            {einsatzForm.error('einsatztitel') && (
              <p className="text-xs text-destructive">{einsatzForm.error('einsatztitel')}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor={einsatzForm.fieldId('einsatz_start')}>{tx('Einsatz Start')}</Label>
              <DatePicker {...einsatzForm.date('einsatz_start')} />
              {einsatzForm.error('einsatz_start') && (
                <p className="text-xs text-destructive">{einsatzForm.error('einsatz_start')}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor={einsatzForm.fieldId('einsatz_ende')}>{tx('Einsatz Ende')}</Label>
              <DatePicker {...einsatzForm.date('einsatz_ende')} />
              {einsatzForm.error('einsatz_ende') && (
                <p className="text-xs text-destructive">{einsatzForm.error('einsatz_ende')}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <Label htmlFor={einsatzForm.fieldId('ort_strasse')}>{tx('Straße')}</Label>
              <Input {...einsatzForm.field('ort_strasse')} placeholder={tx('Musterstraße')} />
            </div>
            <div className="space-y-1">
              <Label htmlFor={einsatzForm.fieldId('ort_hausnummer')}>{tx('Nr.')}</Label>
              <Input {...einsatzForm.field('ort_hausnummer')} placeholder={tx('12')} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor={einsatzForm.fieldId('ort_plz')}>{tx('PLZ')}</Label>
              <Input {...einsatzForm.field('ort_plz')} placeholder={tx('10115')} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label htmlFor={einsatzForm.fieldId('ort_ort')}>{tx('Ort')}</Label>
              <Input {...einsatzForm.field('ort_ort')} placeholder={tx('Berlin')} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <Label htmlFor={einsatzForm.fieldId('routen_position')}>{tx('Routenposition')}</Label>
              <Input {...einsatzForm.number('routen_position')} placeholder={tx('1')} />
            </div>
            <div className="space-y-1">
              <Label htmlFor={einsatzForm.fieldId('geschaetzte_fahrtzeit')}>{tx('Fahrtzeit (Min.)')}</Label>
              <Input {...einsatzForm.number('geschaetzte_fahrtzeit')} placeholder={tx('30')} />
            </div>
            <div className="space-y-1">
              <Label htmlFor={einsatzForm.fieldId('geschaetzte_einsatzdauer')}>{tx('Einsatzdauer (Min.)')}</Label>
              <Input {...einsatzForm.number('geschaetzte_einsatzdauer')} placeholder={tx('120')} />
            </div>
          </div>

          <StepNav
            onNext={() => einsatzForm.validate(['einsatztitel', 'einsatz_start', 'ort_strasse', 'ort_plz', 'ort_ort'])}
            nextStepLabel={tx('Fahrzeug')}
          />
        </div>
      )}

      {/* Schritt 3: Fahrzeug wählen */}
      {step === 3 && (
        <div className="space-y-6">
          {!einsatzStart ? (
            <StepNav onBack={() => setStep(2)} nextDisabled>
              <span className="text-sm text-muted-foreground">
                {tx('Bitte zuerst Einsatz-Start in Schritt 2 festlegen.')}
              </span>
            </StepNav>
          ) : (
            <>
              <EntitySelectStep
                items={fahrzeugverwaltung.map(fz => ({
                  id: fz.record_id,
                  title: fz.fields.bezeichnung ?? fz.record_id,
                  subtitle: fz.fields.kennzeichen,
                  status: fz.fields.fahrzeugtyp
                    ? { key: fz.fields.fahrzeugtyp.key, label: fz.fields.fahrzeugtyp.label }
                    : undefined,
                  stats: [
                    { label: tx('Kennzeichen'), value: fz.fields.kennzeichen ?? '—' },
                    { label: tx('Typ'), value: fz.fields.fahrzeugtyp?.label ?? '—' },
                  ],
                  icon: <IconTruck size={20} className="text-muted-foreground" />,
                }))}
                onSelect={id => {
                  const fz = fahrzeugverwaltung.find(f => f.record_id === id);
                  einsatzForm.set('fahrzeug', id, fz?.fields.bezeichnung ?? id);
                }}
                selectedId={selectedFahrzeugId ?? null}
                searchPlaceholder={tx('Fahrzeug suchen …')}
                emptyText={tx('Keine Fahrzeuge vorhanden.')}
                emptyIcon={<IconTruck size={48} className="text-muted-foreground" />}
              />

              {selectedFahrzeugId && (einsatzStart || einsatzEnde) && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">{tx('Belegungskalender des Fahrzeugs')}</p>
                  <p className="text-xs text-muted-foreground">
                    {tx('Belegte Zeiträume sind markiert. Wähle ggf. andere Zeiten in Schritt 2.')}
                  </p>
                  <AvailabilityRangePicker
                    {...einsatzForm.range('einsatz_start', 'einsatz_ende', { blocked })}
                  />
                </div>
              )}

              <StepNav
                onNext={() => {
                  if (!selectedFahrzeugId) {
                    return false;
                  }
                  return einsatzForm.validate(['fahrzeug']);
                }}
                nextStepLabel={tx('Mitarbeiter')}
              >
                {!selectedFahrzeugId && (
                  <span className="text-xs text-destructive flex items-center gap-1">
                    <IconAlertTriangle size={14} className="shrink-0" />
                    {tx('Bitte ein Fahrzeug auswählen.')}
                  </span>
                )}
              </StepNav>
            </>
          )}
        </div>
      )}

      {/* Schritt 4: Mitarbeiter zuordnen */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {tx('Mehrere Mitarbeiter wählbar. Bitte Arbeitszeitgesetz prüfen.')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {mitarbeiterverwaltung.map(ma => {
                const fullName = [ma.fields.mitarbeiter_vorname, ma.fields.mitarbeiter_nachname].filter(Boolean).join(' ');
                const isSelected = selectedMitarbeiterIds.includes(ma.record_id);
                return (
                  <button
                    key={ma.record_id}
                    type="button"
                    onClick={() => {
                      setSelectedMitarbeiterIds(prev =>
                        isSelected ? prev.filter(id => id !== ma.record_id) : [...prev, ma.record_id],
                      );
                      if (!isSelected) einsatzForm.remember(ma.record_id, fullName);
                    }}
                    className={[
                      'flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors',
                      isSelected
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-card hover:bg-secondary',
                    ].join(' ')}
                  >
                    <IconUsers size={20} className="shrink-0 mt-0.5 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{fullName || ma.record_id}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {ma.fields.rolle?.map(r => r.label).join(', ') ?? '—'}
                      </p>
                      {ma.fields.max_wochenstunden != null && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {tx('Max.')} {ma.fields.max_wochenstunden} {tx('Std./Woche (ArbZG)')}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <span className="shrink-0 text-primary">✓</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMitarbeiterIds.length > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <Checkbox
                id="arbzg-konform"
                checked={arbzgBestaetigt}
                onCheckedChange={v => setArbzgBestaetigt(v === true)}
              />
              <Label htmlFor="arbzg-konform" className="text-sm cursor-pointer leading-relaxed">
                {tx('Ich bestätige, dass die Arbeitszeiten der gewählten Mitarbeiter dem Arbeitszeitgesetz entsprechen (max. 10 Std./Tag, Ruhezeiten eingehalten).')}
              </Label>
            </div>
          )}

          <StepNav
            onNext={() => {
              if (selectedMitarbeiterIds.length === 0) return false;
              einsatzForm.set('mitarbeiter', selectedMitarbeiterIds);
              einsatzForm.set('arbeitszeit_konform', arbzgBestaetigt);
              return true;
            }}
            nextStepLabel={tx('Prüfen')}
          >
            {selectedMitarbeiterIds.length === 0 && (
              <span className="text-xs text-destructive flex items-center gap-1">
                <IconAlertTriangle size={14} className="shrink-0" />
                {tx('Mindestens einen Mitarbeiter wählen.')}
              </span>
            )}
          </StepNav>
        </div>
      )}

      {/* Schritt 5: Zusammenfassung & Bestätigung */}
      {step === 5 && !submit.done && (
        <SummaryStep
          forms={[einsatzForm]}
          submit={submit}
          whatHappensNext={tx('Der Einsatz wird mit Status „Geplant" angelegt und erscheint sofort im Einsatzplan.')}
        />
      )}

      {submit.result && (
        <SuccessStep
          result={submit.result}
          forms={[einsatzForm]}
          title={tx('Einsatz angelegt')}
          whatHappensNext={tx('Der Einsatz kann nun bestätigt und das Eichprotokoll erstellt werden.')}
          next={[
            { label: tx('Weiteren Einsatz planen'), onClick: restart },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
