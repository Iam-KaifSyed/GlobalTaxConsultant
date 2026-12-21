import { useMemo, useState } from 'react';
import { Check, FileText, Layers } from 'lucide-react';
import { services } from '../../lib/services';
import { prefillEnquiry } from '../../lib/prefillEnquiry';
import WhatsAppIcon from '../ui/WhatsAppIcon';
import { ServiceStageIcon, StageVisualPreview, type PlannerPresetId } from './StageVisualPreview';

interface StagePreset {
  id: PlannerPresetId;
  label: string;
  subtitle: string;
  recommendedSlugs: string[];
}

const presets: StagePreset[] = [
  {
    id: 'food',
    label: 'Food / Retail Business',
    subtitle: '24-hour* priority FSSAI food licence, labour licence, trade permit & GST',
    recommendedSlugs: ['food-licence', 'labour-licence', 'trade-licence', 'gst-registration'],
  },
  {
    id: 'startup',
    label: 'New Startup / Company',
    subtitle: 'Entity incorporation (Pvt Ltd / LLP), 24-hour* MSME & GST registration',
    recommendedSlugs: [
      'private-limited-company-registration',
      'msme-registration',
      'gst-registration',
      'digital-signature-certificate',
    ],
  },
  {
    id: 'individual',
    label: 'Taxpayer / Freelancer',
    subtitle: '24-hour* GST registration, monthly GST, ITR & TDS compliance + MSME',
    recommendedSlugs: ['gst-registration', 'income-tax-returns', 'msme-registration'],
  },
  {
    id: 'expansion',
    label: 'Brand, ISO & Global Trade',
    subtitle: 'Trademark protection, ISO quality certification & DGFT IEC readiness',
    recommendedSlugs: ['import-export-code', 'trademark-registration', 'iso-certification'],
  },
  {
    id: 'digital',
    label: 'Digital Presence',
    subtitle: 'Mobile-first business website, trademark & MSME credibility',
    recommendedSlugs: ['website-designing', 'trademark-registration', 'msme-registration'],
  },
];

interface Props {
  waReady: boolean;
  waBaseUrl: string;
}

export default function StageStackBuilder({ waReady, waBaseUrl }: Props) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('startup');
  const currentPreset = presets.find((p) => p.id === selectedPresetId) ?? presets[0];

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(currentPreset.recommendedSlugs);

  const choosePreset = (preset: StagePreset) => {
    setSelectedPresetId(preset.id);
    setSelectedSlugs(preset.recommendedSlugs);
  };

  const toggleService = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  };

  const activeServices = useMemo(
    () => services.filter((s) => selectedSlugs.includes(s.slug)),
    [selectedSlugs],
  );

  const combinedDocs = useMemo(() => {
    const set = new Set<string>();
    activeServices.forEach((s) => s.documents.slice(0, 3).forEach((d) => set.add(d)));
    return Array.from(set).slice(0, 8);
  }, [activeServices]);

  const handleProceed = () => {
    if (activeServices.length === 0) return;
    const titles = activeServices.map((s) => s.title).join(', ');
    const summaryText = `Stage: ${currentPreset.label}\nServices needed: ${titles}`;

    if (waReady) {
      const msg = `Hello Global Tax Consultant, I used the Stage Planner (${currentPreset.label}). I would like guidance on: ${titles}.`;
      window.open(`${waBaseUrl}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      return;
    }

    prefillEnquiry(activeServices[0].title, summaryText);
  };

  return (
    <section
      id="readiness"
      className="section-pad relative z-20 overflow-hidden bg-midnight text-ivory"
      aria-labelledby="readiness-heading"
    >
      <div className="arch-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-96 w-[700px] -translate-x-1/2 rounded-full bg-champagne/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="container-site relative">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne/30 bg-royal-navy/60 px-4 py-1.5">
            <Layers className="h-4 w-4 text-champagne" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-bright">
              Interactive Stage Planner
            </span>
          </div>
          <h2
            id="readiness-heading"
            data-reveal-heading
            className="mt-4 font-display text-3xl font-extrabold leading-tight text-ivory sm:text-5xl"
          >
            Build your exact{' '}
            <span className="font-serif text-[1.15em] italic font-bold text-gold-bright">
              compliance stack.
            </span>
          </h2>
          <p className="mt-3 text-base text-muted-light md:text-lg">
            Select your business stage to preview the relevant services and typical documents — before you speak with an advisor.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-5xl rounded-3xl border border-champagne/25 bg-royal-navy/50 p-6 shadow-large backdrop-blur-xl md:p-10">
          {/* Stage Preset Selector */}
          <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Select business stage">
            {presets.map((p) => {
              const isSelected = p.id === selectedPresetId;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => choosePreset(p)}
                  className={`min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                    isSelected
                      ? 'bg-champagne text-btn-primary-fg shadow-[0_0_24px_color-mix(in_srgb,var(--color-champagne)_35%,transparent)]'
                      : 'border border-dark-border bg-midnight/70 text-ivory/85 hover:border-champagne/50 hover:text-gold-bright'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-champagne/20 bg-midnight/65 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne">
                Selected Stage Stack
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-ivory">{currentPreset.label}</h3>
              <p className="mt-0.5 text-sm text-muted-light">{currentPreset.subtitle}</p>
            </div>
            <StageVisualPreview presetId={currentPreset.id} />
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Interactive Service Toggles */}
            <div className="min-w-0 lg:col-span-7">
              <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-champagne">
                1. Confirm or adjust services ({selectedSlugs.length} selected)
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {services.map((s) => {
                  const checked = selectedSlugs.includes(s.slug);
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      onClick={() => toggleService(s.slug)}
                      aria-pressed={checked}
                      className={`flex min-h-[56px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                        checked
                          ? 'border-champagne bg-champagne/15 text-ivory'
                          : 'border-dark-border bg-midnight/60 text-muted-light hover:border-champagne/40 hover:text-ivory'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <ServiceStageIcon slug={s.slug} />
                        <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold leading-tight">{s.shortTitle}</span>
                          {s.priority24h && (
                            <span className="badge-24h badge-24h--dark badge-24h--compact">
                              <span className="badge-24h-dot" aria-hidden="true" />
                              <span>24H*</span>
                            </span>
                          )}
                        </span>
                      </span>
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                          checked
                            ? 'border-champagne bg-champagne text-btn-primary-fg'
                            : 'border-dark-border bg-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Live Indicative Document Readiness & Action */}
            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-champagne/25 bg-midnight/85 p-6 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-champagne">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>2. Typical Documents to Keep Ready</span>
                </div>

                {activeServices.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-light">
                    Select at least one service on the left to preview its indicative document checklist.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {combinedDocs.map((doc) => (
                      <li key={doc} className="flex items-start gap-2.5 text-xs leading-relaxed text-ivory/90">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne" aria-hidden="true" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-5 rounded-xl border-l-2 border-champagne bg-royal-navy/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted-light">
                  Government charges and our professional charges are quoted together in one total before work starts. Please avoid sending sensitive documents through this form.
                </div>
              </div>

              <button
                type="button"
                disabled={activeServices.length === 0}
                onClick={handleProceed}
                className="btn-primary btn-shimmer mt-6 w-full text-sm"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>
                  {waReady
                    ? `Send ${activeServices.length}-Service Stack to WhatsApp`
                    : `Pre-fill Enquiry with ${activeServices.length} Service${activeServices.length === 1 ? '' : 's'}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
