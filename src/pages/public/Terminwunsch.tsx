import { useEffect, useMemo, useState } from 'react';
import { PublicShell } from '@/components/PublicShell';
import {
  loadPublicPagesConfig,
  prepareChallenge,
  PageUnavailableError,
  type PublicPagesConfig,
  type PublicPageConfig,
} from '@/lib/publicClient';
import { useStepForm, useJourneySubmit } from '@/lib/journey';
import { createPublicPort } from '@/lib/journey/publicPort';
import { IntentWizardShell, type WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { ChoiceGroup } from '@/components/blocks/ChoiceGroup';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { tx } from '@/i18n';

function FieldError({ message }: { message: string | undefined }) {
  if (!message) return null;
  return <p className="text-sm text-destructive mt-1">{message}</p>;
}

export default function Terminwunsch() {
  const STEPS: WizardStep[] = [
  { key: 'kontakt', label: tx('Kontaktdaten') },
  { key: 'einsatzort', label: tx('Einsatzort') },
  { key: 'waagen', label: tx('Waagen-Infos') },
  { key: 'termin', label: tx('Wunschtermin') },
  { key: 'pruefung', label: tx('Prüfung') },
];

  const [cfg, setCfg] = useState<PublicPagesConfig | null>(null);
  const [page, setPage] = useState<PublicPageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    loadPublicPagesConfig('terminwunsch').then(c => {
      setCfg(c);
      setPage(c?.pages['terminwunsch'] ?? null);
      setLoading(false);
      if (!c?.pages['terminwunsch']) setUnavailable(true);
    }).catch(err => {
      if (err instanceof PageUnavailableError) setUnavailable(true);
      setLoading(false);
    });
  }, []);

  const port = useMemo(
    () => (cfg && page ? createPublicPort(cfg, page) : null),
    [cfg, page],
  );

  const f = useStepForm('terminwunsch', {
    fields: [
      'kunde_firmenname', 'kunde_vorname', 'kunde_nachname',
      'kunde_telefon', 'kunde_email',
      'einsatzort_strasse', 'einsatzort_hausnummer', 'einsatzort_plz', 'einsatzort_ort',
      'waagenart', 'anzahl_waagen', 'waagen_hersteller', 'letzte_eichung',
      'wunschdatum', 'alternativdatum', 'besonderheiten',
      'datenschutz_zustimmung',
    ],
    required: {
      kunde_firmenname: true,
      kunde_vorname: true,
      kunde_nachname: true,
      kunde_telefon: true,
      kunde_email: false,
      einsatzort_strasse: true,
      einsatzort_hausnummer: true,
      einsatzort_plz: true,
      einsatzort_ort: true,
      waagenart: true,
      anzahl_waagen: true,
      waagen_hersteller: false,
      letzte_eichung: false,
      wunschdatum: true,
      alternativdatum: false,
      besonderheiten: false,
      datenschutz_zustimmung: true,
    },
    steps: {
      kunde_firmenname: 1, kunde_vorname: 1, kunde_nachname: 1,
      kunde_telefon: 1, kunde_email: 1,
      einsatzort_strasse: 2, einsatzort_hausnummer: 2, einsatzort_plz: 2, einsatzort_ort: 2,
      waagenart: 3, anzahl_waagen: 3, waagen_hersteller: 3, letzte_eichung: 3,
      wunschdatum: 4, alternativdatum: 4, besonderheiten: 4, datenschutz_zustimmung: 4,
    },
  });

  const submit = useJourneySubmit(
    port ?? { door: 'public', list: async () => [], create: async () => { throw new Error(tx('not ready')); }, ref: () => '' },
    [{ key: 'terminwunsch', entity: 'terminwunsch', form: f, primary: true }],
    { draftKey: 'terminwunsch' },
  );

  const restart = () => {
    f.reset();
    submit.reset();
    setStep(1);
  };

  const handleFirstInteract = () => {
    if (cfg && page) {
      const ep = page.endpoints?.find(e => e.op === 'create');
      if (ep) prepareChallenge(cfg, page, 'POST', `/apps/${ep.app_id}/records`);
    }
  };

  if (loading || unavailable) {
    return <PublicShell loading={loading} unavailable={unavailable} />;
  }

  return (
    <PublicShell
      title={tx('Eichtermin anfragen')}
      description={tx('Füllen Sie das Formular aus — wir melden uns schnellstmöglich zur Terminbestätigung.')}
    >
      <div onClick={handleFirstInteract} onFocus={handleFirstInteract}>
        <IntentWizardShell
          steps={STEPS}
          currentStep={step}
          onStepChange={setStep}
          back={false}
          forms={[f]}
          draftKey="terminwunsch"
          intro={{
            description: tx('In wenigen Schritten einen Eichtermin für Ihre Fahrzeugwaage anfragen.'),
            needs: [
              tx('Firmenname und Kontaktdaten'),
              tx('Adresse des Einsatzorts'),
              tx('Informationen zur Waage'),
              tx('Gewünschter Termin'),
            ],
            estimatedMinutes: 3,
            startLabel: tx('Jetzt anfragen'),
          }}
        >
          {/* Schritt 1: Kontaktdaten */}
          {step === 1 && !submit.result && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">{tx('Kontaktdaten')}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {tx('Damit wir Sie zur Terminbestätigung erreichen können.')}
                </p>
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('kunde_firmenname')}>
                  {tx('Firmenname')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  {...f.field('kunde_firmenname')}
                  placeholder={tx('Mustermann GmbH')}
                  autoComplete="organization"
                />
                <FieldError message={f.error('kunde_firmenname')} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor={f.fieldId('kunde_vorname')}>
                    {tx('Vorname')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...f.field('kunde_vorname')}
                    placeholder={tx('Max')}
                    autoComplete="given-name"
                  />
                  <FieldError message={f.error('kunde_vorname')} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={f.fieldId('kunde_nachname')}>
                    {tx('Nachname')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...f.field('kunde_nachname')}
                    placeholder={tx('Mustermann')}
                    autoComplete="family-name"
                  />
                  <FieldError message={f.error('kunde_nachname')} />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('kunde_telefon')}>
                  {tx('Telefon')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  {...f.field('kunde_telefon')}
                  placeholder="+49 123 456789"
                  autoComplete="tel"
                />
                <FieldError message={f.error('kunde_telefon')} />
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('kunde_email')}>
                  {tx('E-Mail-Adresse')}
                </Label>
                <Input
                  {...f.field('kunde_email')}
                  placeholder={tx('max@mustermann.de')}
                  autoComplete="email"
                />
                <FieldError message={f.error('kunde_email')} />
              </div>

              <StepNav
                onNext={() => f.validate(['kunde_firmenname', 'kunde_vorname', 'kunde_nachname', 'kunde_telefon', 'kunde_email'])}
                nextStepLabel={tx('Einsatzort')}
              />
            </div>
          )}

          {/* Schritt 2: Einsatzort */}
          {step === 2 && !submit.result && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">{tx('Einsatzort')}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {tx('Adresse, an der die Eichung durchgeführt werden soll.')}
                </p>
              </div>

              <div className="grid grid-cols-[1fr_auto] gap-4">
                <div className="space-y-1">
                  <Label htmlFor={f.fieldId('einsatzort_strasse')}>
                    {tx('Straße')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...f.field('einsatzort_strasse')}
                    placeholder={tx('Musterstraße')}
                    autoComplete="address-line1"
                  />
                  <FieldError message={f.error('einsatzort_strasse')} />
                </div>
                <div className="space-y-1 w-28">
                  <Label htmlFor={f.fieldId('einsatzort_hausnummer')}>
                    {tx('Nr.')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...f.field('einsatzort_hausnummer')}
                    placeholder="12a"
                    autoComplete="address-line2"
                  />
                  <FieldError message={f.error('einsatzort_hausnummer')} />
                </div>
              </div>

              <div className="grid grid-cols-[auto_1fr] gap-4">
                <div className="space-y-1 w-32">
                  <Label htmlFor={f.fieldId('einsatzort_plz')}>
                    {tx('PLZ')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...f.field('einsatzort_plz')}
                    placeholder="12345"
                    autoComplete="postal-code"
                    inputMode="numeric"
                  />
                  <FieldError message={f.error('einsatzort_plz')} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={f.fieldId('einsatzort_ort')}>
                    {tx('Ort')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...f.field('einsatzort_ort')}
                    placeholder={tx('Musterstadt')}
                    autoComplete="address-level2"
                  />
                  <FieldError message={f.error('einsatzort_ort')} />
                </div>
              </div>

              <StepNav
                onNext={() => f.validate(['einsatzort_strasse', 'einsatzort_hausnummer', 'einsatzort_plz', 'einsatzort_ort'])}
                nextStepLabel={tx('Waagen-Infos')}
              />
            </div>
          )}

          {/* Schritt 3: Waagen-Infos */}
          {step === 3 && !submit.result && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">{tx('Waagen-Informationen')}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {tx('Details zur zu eichenden Fahrzeugwaage.')}
                </p>
              </div>

              <div className="space-y-2">
                <Label id="waagenart-label">
                  {tx('Art der Waage')} <span className="text-destructive">*</span>
                </Label>
                <ChoiceGroup
                  {...f.choice('waagenart')}
                  aria-labelledby="waagenart-label"
                />
                <FieldError message={f.error('waagenart')} />
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('anzahl_waagen')}>
                  {tx('Anzahl der Waagen')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  {...f.number('anzahl_waagen')}
                  min={1}
                  placeholder="1"
                  className="w-32"
                />
                <FieldError message={f.error('anzahl_waagen')} />
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('waagen_hersteller')}>
                  {tx('Hersteller (falls bekannt)')}
                </Label>
                <Input
                  {...f.field('waagen_hersteller')}
                  placeholder={tx('z. B. Schenck, Pfister, Mettler-Toledo')}
                />
                <FieldError message={f.error('waagen_hersteller')} />
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('letzte_eichung')}>
                  {tx('Datum der letzten Eichung (falls bekannt)')}
                </Label>
                <Input
                  {...f.field('letzte_eichung')}
                  type="date"
                  className="w-48"
                />
                <FieldError message={f.error('letzte_eichung')} />
              </div>

              <StepNav
                onNext={() => f.validate(['waagenart', 'anzahl_waagen', 'waagen_hersteller', 'letzte_eichung'])}
                nextStepLabel={tx('Wunschtermin')}
              />
            </div>
          )}

          {/* Schritt 4: Wunschtermin */}
          {step === 4 && !submit.result && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">{tx('Wunschtermin')}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {tx('Wann soll die Eichung stattfinden? Ein Alternativtermin hilft uns bei der Planung.')}
                </p>
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('wunschdatum')}>
                  {tx('Wunschdatum und Uhrzeit')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  {...f.field('wunschdatum')}
                  type="datetime-local"
                  className="w-64"
                />
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tx('Bitte beachten: Eichungen nur Mo–Fr, 7:00–17:00 Uhr.')}
                </p>
                <FieldError message={f.error('wunschdatum')} />
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('alternativdatum')}>
                  {tx('Alternativtermin (optional)')}
                </Label>
                <Input
                  {...f.field('alternativdatum')}
                  type="datetime-local"
                  className="w-64"
                />
                <FieldError message={f.error('alternativdatum')} />
              </div>

              <div className="space-y-1">
                <Label htmlFor={f.fieldId('besonderheiten')}>
                  {tx('Besonderheiten / Hinweise (optional)')}
                </Label>
                <Textarea
                  {...f.field('besonderheiten')}
                  placeholder={tx('z. B. Zufahrtsbeschränkungen, benötigte Voranmeldung, besondere Anforderungen …')}
                  rows={3}
                />
                <FieldError message={f.error('besonderheiten')} />
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/30 p-4">
                <Checkbox
                  {...f.checkbox('datenschutz_zustimmung')}
                  className="mt-0.5 shrink-0"
                />
                <label
                  htmlFor={f.fieldId('datenschutz_zustimmung')}
                  className="text-sm leading-relaxed cursor-pointer"
                >
                  {tx('Ich stimme zu, dass meine Angaben zur Bearbeitung meiner Terminanfrage gespeichert werden. Die Daten werden ausschließlich für die Einsatzplanung verwendet und nicht an Dritte weitergegeben.')} <span className="text-destructive">*</span>
                </label>
              </div>
              {f.error('datenschutz_zustimmung') && (
                <FieldError message={f.error('datenschutz_zustimmung')} />
              )}

              <StepNav
                onNext={() => f.validate(['wunschdatum', 'alternativdatum', 'besonderheiten', 'datenschutz_zustimmung'])}
                nextStepLabel={tx('Prüfung')}
              />
            </div>
          )}

          {/* Schritt 5: Zusammenfassung + Absenden */}
          {step === 5 && !submit.result && (
            <SummaryStep
              forms={[f]}
              submit={submit}
              whatHappensNext={tx('Wir prüfen Ihren Terminwunsch und melden uns innerhalb von 1–2 Werktagen mit einer Bestätigung.')}
              confirmLabel={tx('Terminwunsch absenden')}
            />
          )}

          {/* Erfolgsmeldung */}
          {submit.result && (
            <SuccessStep
              result={submit.result}
              forms={[f]}
              title={tx('Terminwunsch eingegangen!')}
              whatHappensNext={tx('Unser Team prüft Ihren Wunschtermin und meldet sich in Kürze per Telefon oder E-Mail mit einer Terminbestätigung.')}
              referencePrefix="TW"
              next={[{ label: tx('Weitere Anfrage stellen'), onClick: restart }]}
            />
          )}
        </IntentWizardShell>
      </div>
    </PublicShell>
  );
}
