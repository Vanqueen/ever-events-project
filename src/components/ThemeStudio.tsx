import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useReveal } from '../lib/useReveal';
import { useApp } from '../lib/AppContext';
import {
  Sparkles,
  Loader2,
  Copy,
  Check,
  Download,
  Send,
  AlertCircle,
  Users,
  Wallet,
  Palette,
  CalendarClock,
  ChevronDown,
  BookOpen,
} from 'lucide-react';

type Color = { name: string; hex: string; usage: string };
type BudgetItem = {
  percentage: number;
  details: any; category: string; amount: number; percent: number 
};
type Phase = {
  task: string;
  period: string;
  description: string; phase: string; timing: string; details: string 
};
type Magazine = {
  coverTitle: string;
  editorialIntro: string;
  organizers: string[];
  details: string[];
  imageIdeas: string[];
  imageCaption: string;
};
type StudioResult = {
  title?: string;
  tagline?: string;
  concept: string;
  description: string;
  venue?: string;
  eventTheme?: string;
  coverImage?: string;
  galleryImages?: string[];
  colors: Color[];
  budget: BudgetItem[];
  retroplanning: Phase[];
  budgetBreakdown?: Array<BudgetItem & { details?: string }>;
  timeline?: Array<Phase & { period?: string; task?: string; description?: string }>;
  expertTip?: string;
  isFallback?: boolean;
  magazine?: Magazine & { whyChooseUs?: string[]; signatureMoments?: string[] };
};

type EventUniverse = { id: string; label: string; hint: string };

const eventUniverses: Record<'fr' | 'en', EventUniverse[]> = {
  fr: [
    { id: 'garden-party', label: 'Garden Party', hint: 'Plein air, florale, lumière dorée' },
    { id: 'grand-bal', label: 'Grand Bal', hint: 'Château, chandeliers, élégance intemporelle' },
    { id: 'boheme-sauvage', label: 'Bohème Sauvage', hint: 'Libre, organique, festival intimiste' },
    { id: 'minimal-chic', label: 'Minimal Chic', hint: 'Épuré, contemporain, lignes nettes' },
    { id: 'riviera-sunset', label: 'Riviera Sunset', hint: 'Côte, golden hour, fête estivale' },
    { id: 'fete-champetre', label: 'Fête Champêtre', hint: 'Longues tables, nature, convivialité' },
    { id: 'luxe-intime', label: 'Luxe Intime', hint: 'Cercle restreint, velours, raffinement' },
    { id: 'nuit-etoilee', label: 'Nuit Étoilée', hint: 'Soirée, scintillement, magie nocturne' },
  ],
  en: [
    { id: 'garden-party', label: 'Garden Party', hint: 'Open air, floral, golden light' },
    { id: 'grand-bal', label: 'Grand Ball', hint: 'Castle, chandeliers, timeless elegance' },
    { id: 'boheme-sauvage', label: 'Wild Bohemian', hint: 'Free, organic, intimate festival' },
    { id: 'minimal-chic', label: 'Minimal Chic', hint: 'Clean, contemporary, sharp lines' },
    { id: 'riviera-sunset', label: 'Riviera Sunset', hint: 'Coast, golden hour, summer celebration' },
    { id: 'fete-champetre', label: 'Country Feast', hint: 'Long tables, nature, conviviality' },
    { id: 'luxe-intime', label: 'Intimate Luxury', hint: 'Small circle, velvet, refinement' },
    { id: 'nuit-etoilee', label: 'Starry Night', hint: 'Evening, sparkle, nocturnal magic' },
  ],
};

const seasons = {
  fr: ['Printemps', 'Été', 'Automne', 'Hiver'],
  en: ['Spring', 'Summer', 'Autumn', 'Winter'],
};

type ResultTab = 'concept' | 'editorial' | 'palette' | 'budget' | 'planning';

function AccordionSection({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-[2px] border border-pearl-300/60 bg-white/60 dark:border-cream-400/15 dark:bg-ink-900/35">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne-600 dark:text-champagne-400">{title}</span>
        <ChevronDown size={14} className={`text-ink-500 transition-transform dark:text-cream-400 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="border-t border-pearl-200/80 px-4 pb-4 pt-3 dark:border-cream-400/10">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ThemeStudio() {
  const { t, lang } = useApp();
  const { ref, visible } = useReveal<HTMLDivElement>();
  const [budget, setBudget] = useState(30000);
  const [guests, setGuests] = useState(120);
  const universeList = eventUniverses[lang];
  const seasonList = seasons[lang];
  const [eventTheme, setEventTheme] = useState(universeList[0].id);
  const [season, setSeason] = useState(seasonList[1]);
  const [venue, setVenue] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<StudioResult | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('concept');

  const selectedUniverse = universeList.find((u) => u.id === eventTheme) ?? universeList[0];

  const generate = async () => {
    const promptText = customPrompt.trim();
    if (!promptText) {
      setError(t.studio.customPromptRequired);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setActiveTab('concept');
    try {
      const resp = await fetch('/api/theme-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget, guests, eventTheme, season, lang, customPrompt: promptText, venue }),
      });
      const data = await resp.json();
      if (!resp.ok || data.error) {
        throw new Error(data.error || `Error (${resp.status})`);
      }
      setResult(data as StudioResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const copyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopied(hex);
    setTimeout(() => setCopied(null), 1500);
  };

  const sendToContact = () => {
    if (!result) return;
    const payload = {
      concept: result.concept,
      budget: `${budget} €`,
      guests: `${guests}`,
      venue: venue || 'Non précisé',
      eventTheme: selectedUniverse.label,
      colors: result.colors.map((c) => `${c.name} (${c.hex})`),
    };
    sessionStorage.setItem('everafter_studio_data', JSON.stringify(payload));
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      const ta = document.getElementById('contact-message') as HTMLTextAreaElement | null;
      if (ta) {
        ta.value = lang === 'fr'
          ? `Bonjour,\n\nJe reviens vers vous après avoir utilisé le Studio de Création IA. Voici les éléments générés :\n\nConcept : ${result.concept}\nUnivers : ${selectedUniverse.label}\nBudget : ${budget} €\nInvités : ${guests}\nLieu : ${venue || 'Non précisé'}\nPalette : ${result.colors.map((c) => `${c.name} (${c.hex})`).join(', ')}\n\nJ'aimerais en discuter lors d'un rendez-vous.\n\nMerci`
          : `Hello,\n\nI'm reaching out after using the AI Creation Studio. Here are the generated elements:\n\nConcept: ${result.concept}\nUniverse: ${selectedUniverse.label}\nBudget: ${budget} €\nGuests: ${guests}\nVenue: ${venue || 'Not specified'}\nPalette: ${result.colors.map((c) => `${c.name} (${c.hex})`).join(', ')}\n\nI'd love to discuss this during a meeting.\n\nThank you`;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 600);
  };

  const downloadPDF = () => {
    if (!result) return;
    const w = window.open('', '_blank');
    if (!w) return;
    const colorsHtml = result.colors
      .map((c) => `<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px"><div style="width:32px;height:32px;border-radius:4px;background:${c.hex};border:1px solid #ddd"></div><div><strong>${c.name}</strong> — <code>${c.hex}</code><br><span style="font-size:13px;color:#666">${c.usage}</span></div></div>`)
      .join('');
    const budgetHtml = (result.budgetBreakdown?.length ? result.budgetBreakdown : result.budget)
      .map((b) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee"><span>${b.category}</span><strong>${b.amount.toLocaleString('fr-FR')} €</strong></div>`)
      .join('');
    const phasesHtml = (result.timeline?.length ? result.timeline : result.retroplanning)
      .map((p) => `<div style="margin-bottom:12px"><strong>${p.task || p.phase}</strong> — <em>${p.period || p.timing}</em><br><span style="font-size:14px;color:#555">${p.description || p.details}</span></div>`)
      .join('');
    const galleryHtml = result.galleryImages?.length ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:16px 0">${result.galleryImages.slice(0, 3).map((image) => `<img src="${image}" style="width:100%;height:120px;object-fit:cover;border-radius:8px;border:1px solid #e7dcc4" />`).join('')}</div>` : '';
    const magazineHtml = result.magazine ? `
      <h2>Magazine éditorial</h2>
      ${result.coverImage ? `<img src="${result.coverImage}" style="width:100%;height:240px;object-fit:cover;border-radius:10px;border:1px solid #e7dcc4;margin-bottom:12px" />` : ''}
      <div style="border:1px solid #e7dcc4;padding:16px;border-radius:10px;background:#faf7f2">
        <div style="font-size:1.2em;font-weight:600;margin-bottom:8px">${result.magazine.coverTitle}</div>
        <p>${result.magazine.editorialIntro}</p>
        <div style="margin-top:12px"><strong>Organisateurs</strong><ul>${result.magazine.organizers.map((o) => `<li>${o}</li>`).join('')}</ul></div>
        <div style="margin-top:12px"><strong>Détails</strong><ul>${result.magazine.details.map((d) => `<li>${d}</li>`).join('')}</ul></div>
        <div style="margin-top:12px"><strong>Images & références</strong><div>${result.magazine.imageIdeas.join(' • ')}</div></div>
        ${result.magazine.whyChooseUs?.length ? `<div style="margin-top:12px"><strong>Pourquoi nous choisir</strong><ul>${result.magazine.whyChooseUs.map((item) => `<li>${item}</li>`).join('')}</ul></div>` : ''}
        ${result.magazine.signatureMoments?.length ? `<div style="margin-top:12px"><strong>Moments signature</strong><div>${result.magazine.signatureMoments.join(' • ')}</div></div>` : ''}
      </div>
      ${galleryHtml}` : '';

    w.document.write(`<!doctype html><html><head><title>${result.concept}</title><style>
      body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 24px;color:#221e1a;line-height:1.6}
      h1{font-size:2.4em;font-weight:300;margin-bottom:0}
      .eyebrow{font-family:Arial,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:3px;color:#a08858;margin-bottom:8px}
      .meta{font-family:Arial,sans-serif;font-size:14px;color:#888;margin-bottom:30px}
      h2{font-size:1.3em;font-weight:400;border-bottom:1px solid #ddd;padding-bottom:6px;margin-top:28px}
      code{font-family:monospace;font-size:13px}
      img{max-width:100%}
      @media print{body{margin:20px}}
    </style></head><body>
      <div class="eyebrow">Ever After Events — ${t.studio.eyebrow}</div>
      <h1>${result.concept}</h1>
      <div class="meta">Budget: ${budget.toLocaleString('fr-FR')} € · ${guests} ${t.studio.guests.toLowerCase()} · ${t.studio.univers}: ${selectedUniverse.label} · ${t.studio.season}: ${season}${venue ? ` · ${t.studio.venue}: ${venue}` : ''}</div>
      <p>${result.description}</p>
      ${magazineHtml}
      <h2>${t.studio.palette}</h2>
      ${colorsHtml}
      <h2>${t.studio.budgetTitle}</h2>
      ${budgetHtml}
      <h2>${t.studio.retroplanning}</h2>
      ${phasesHtml}
      <p style="margin-top:40px;font-size:12px;color:#999;text-align:center">Ever After Events — ${t.studio.eyebrow}</p>
      </body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  const tabs: { id: ResultTab; label: string; icon: React.ReactNode }[] = [
    { id: 'concept', label: t.studio.tabConcept, icon: <Sparkles size={13} /> },
    { id: 'editorial', label: t.studio.tabEditorial, icon: <BookOpen size={13} /> },
    { id: 'palette', label: t.studio.tabPalette, icon: <Palette size={13} /> },
    { id: 'budget', label: t.studio.tabBudget, icon: <Wallet size={13} /> },
    { id: 'planning', label: t.studio.tabPlanning, icon: <CalendarClock size={13} /> },
  ];

  return (
    <section id="studio" className="relative overflow-hidden bg-pearl-100 py-24 text-ink-900 transition-colors duration-500 dark:bg-ink-900 dark:text-cream-100 md:py-36">
      <div className="grain absolute inset-0 opacity-[0.04] mix-blend-overlay" />
      <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-rose-200/30 blur-3xl dark:bg-rose-900/10" />
      <div className="absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-champagne-200/40 blur-3xl dark:bg-champagne-900/10" />

      <div className="container-luxe relative">
        <div ref={ref} className="mx-auto mb-14 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-champagne-300/40 bg-champagne-100/60 px-4 py-1.5 dark:border-champagne-400/30 dark:bg-champagne-900/20">
            <Sparkles size={14} className="text-champagne-600 dark:text-champagne-400" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-champagne-700 dark:text-champagne-300">{t.studio.badge}</span>
          </div>
          <p className={`eyebrow ${visible ? 'animate-fade-up' : 'opacity-0'}`}>{t.studio.eyebrow}</p>
          <h2
            className={`mt-5 h-display text-4xl text-ink-900 dark:text-cream-100 sm:text-5xl md:text-6xl ${
              visible ? 'animate-fade-up' : 'opacity-0'
            }`}
            style={{ animationDelay: '120ms' }}
          >
            {t.studio.title1}
            <br />
            <span className="italic text-champagne-600 dark:text-champagne-400">{t.studio.title2}</span>
          </h2>
          <p
            className={`mx-auto mt-6 max-w-xl text-lg font-light leading-relaxed text-ink-600 dark:text-cream-400/80 ${
              visible ? 'animate-fade-up' : 'opacity-0'
            }`}
            style={{ animationDelay: '240ms' }}
          >
            {t.studio.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Controls */}
          <div className="lg:col-span-5">
            <div className="rounded-[2px] border border-pearl-300/60 bg-white/80 p-7 shadow-[0_18px_60px_rgba(0,0,0,0.04)] dark:border-cream-400/10 dark:bg-ink-800/60 md:p-9">
              {/* Budget slider */}
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-500 dark:text-cream-400">
                    <Wallet size={14} className="text-champagne-600 dark:text-champagne-400" />
                    {t.studio.budget}
                  </label>
                  <span className="font-serif text-2xl font-light text-champagne-700 dark:text-champagne-300">
                    {budget.toLocaleString('fr-FR')} €
                  </span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={100000}
                  step={1000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="slider-luxe w-full"
                />
                <div className="mt-1 flex justify-between text-[10px] uppercase tracking-[0.15em] text-ink-400 dark:text-cream-500">
                  <span>10 000 €</span>
                  <span>100 000 €</span>
                </div>
              </div>

              {/* Guests slider */}
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-500 dark:text-cream-400">
                    <Users size={14} className="text-champagne-600 dark:text-champagne-400" />
                    {t.studio.guests}
                  </label>
                  <span className="font-serif text-2xl font-light text-champagne-700 dark:text-champagne-300">{guests}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={350}
                  step={5}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="slider-luxe w-full"
                />
                <div className="mt-1 flex justify-between text-[10px] uppercase tracking-[0.15em] text-ink-400 dark:text-cream-500">
                  <span>20</span>
                  <span>350</span>
                </div>
              </div>

              {/* Event Universe (style + ambiance merged) */}
              <div className="mb-6">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-ink-500 dark:text-cream-400">{t.studio.univers}</label>
                <p className="mb-3 text-xs font-light text-ink-400 dark:text-cream-500">{t.studio.universDesc}</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {universeList.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setEventTheme(u.id)}
                      className={`rounded-[2px] px-3 py-2.5 text-left transition-all duration-300 ${
                        eventTheme === u.id
                          ? 'bg-champagne-500 text-white shadow-sm'
                          : 'border border-pearl-300/80 bg-pearl-50/80 text-ink-700 hover:border-champagne-300 dark:border-cream-400/20 dark:bg-ink-900/40 dark:text-cream-300 dark:hover:border-champagne-400/50'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{u.label}</span>
                      <span className={`mt-0.5 block text-[10px] font-light leading-snug ${eventTheme === u.id ? 'text-white/80' : 'text-ink-400 dark:text-cream-500'}`}>
                        {u.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Venue */}
              <div className="mb-6">
                <label className="mb-3 block text-xs font-semibold uppercase tracking-[0.2em] text-ink-500 dark:text-cream-400">{t.studio.venue}</label>
                <input
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder={t.studio.venuePlaceholder}
                  className="w-full rounded-[2px] border border-pearl-300/80 bg-white/90 px-4 py-3 text-sm font-light text-ink-900 placeholder:text-ink-300 focus:border-champagne-400/60 focus:outline-none dark:border-cream-400/20 dark:bg-ink-900/40 dark:text-cream-100 dark:placeholder:text-cream-500/50"
                />
              </div>

              {/* Custom prompt */}
              <div className="mb-8">
                <label className="mb-3 block text-xs font-semibold uppercase tracking-[0.2em] text-ink-500 dark:text-cream-400">
                  {t.studio.customPromptLabel}
                </label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  rows={4}
                  required
                  placeholder={t.studio.customPromptPlaceholder}
                  className="w-full resize-none rounded-[2px] border border-pearl-300/80 bg-white/90 px-4 py-3 text-sm font-light text-ink-900 placeholder:text-ink-300 focus:border-champagne-400/60 focus:outline-none dark:border-cream-400/20 dark:bg-ink-900/40 dark:text-cream-100 dark:placeholder:text-cream-500/50"
                />
              </div>

              {/* Season */}
              <div className="mb-8">
                <label className="mb-3 block text-xs font-semibold uppercase tracking-[0.2em] text-ink-500 dark:text-cream-400">{t.studio.season}</label>
                <div className="flex flex-wrap gap-2">
                  {seasonList.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeason(s)}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 ${
                        season === s
                          ? 'bg-champagne-500 text-white'
                          : 'border border-pearl-300/80 text-ink-600 hover:border-champagne-300 dark:border-cream-400/25 dark:text-cream-300 dark:hover:border-champagne-400/50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={generate}
                disabled={loading || !customPrompt.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-champagne-500 py-4 text-xs font-bold uppercase tracking-[0.25em] text-white transition-all duration-500 hover:bg-champagne-600 disabled:opacity-60"
              >
                {loading ? (
                  <><Loader2 size={16} className="animate-spin" />{t.studio.generating}</>
                ) : (
                  <><Sparkles size={16} />{t.studio.generate}</>
                )}
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-[2px] border border-rose-300/40 bg-rose-50/80 p-8 text-center dark:bg-rose-900/20"
                >
                  <AlertCircle size={36} className="text-rose-500" />
                  <p className="mt-4 max-w-md text-sm font-light text-ink-700 dark:text-cream-300">{error}</p>
                  <p className="mt-2 text-xs text-ink-400 dark:text-cream-500">{t.studio.errorHint}</p>
                </motion.div>
              )}

              {!error && !result && !loading && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-[2px] border border-dashed border-pearl-300/80 bg-white/50 p-8 text-center dark:border-cream-400/20 dark:bg-ink-800/30"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-champagne-100/80 dark:bg-champagne-900/20">
                    <Sparkles size={28} className="text-champagne-500/70" />
                  </div>
                  <p className="mt-5 max-w-xs font-serif text-xl font-light text-ink-700 dark:text-cream-200">{t.studio.emptyTitle}</p>
                  <p className="mt-2 text-sm font-light text-ink-400 dark:text-cream-500">{t.studio.emptyDesc}</p>
                </motion.div>
              )}

              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-[2px] border border-pearl-300/60 bg-white/70 p-8 text-center dark:border-cream-400/15 dark:bg-ink-800/30"
                >
                  <Loader2 size={36} className="animate-spin text-champagne-500" />
                  <p className="mt-5 font-serif text-xl font-light text-ink-700 dark:text-cream-200">{t.studio.loadingTitle}</p>
                  <p className="mt-2 text-sm font-light text-ink-400 dark:text-cream-500">{t.studio.loadingDesc}</p>
                </motion.div>
              )}

              {result && !loading && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="flex max-h-[720px] flex-col rounded-[2px] border border-pearl-300/60 bg-white/85 shadow-sm dark:border-cream-400/15 dark:bg-ink-800/50"
                >
                  {/* Header + tabs */}
                  <div className="border-b border-pearl-200/80 p-5 dark:border-cream-400/10 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-champagne-600 dark:text-champagne-400">{t.studio.concept}</p>
                        <h3 className="mt-1 font-serif text-2xl font-light text-ink-900 dark:text-cream-100 md:text-3xl">{result.title || result.concept}</h3>
                        {result.tagline ? <p className="mt-2 text-sm font-light italic text-ink-600 dark:text-cream-400">{result.tagline}</p> : null}
                      </div>
                      {result.isFallback && (
                        <span className="shrink-0 rounded-full border border-rose-300/50 bg-rose-50 px-2.5 py-1 text-[10px] uppercase tracking-wider text-rose-600 dark:border-rose-700/40 dark:bg-rose-900/20 dark:text-rose-300">
                          {lang === 'fr' ? 'Mode démo' : 'Demo mode'}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.15em] text-ink-500 dark:text-cream-500">
                      <span className="rounded-full border border-champagne-300/40 bg-champagne-50/80 px-3 py-1 dark:border-champagne-700/30 dark:bg-champagne-900/20">{selectedUniverse.label}</span>
                      {result.venue ? <span className="rounded-full border border-pearl-300/60 px-3 py-1">{t.studio.venue}: {result.venue}</span> : null}
                    </div>
                    <div className="mt-4 flex gap-1 overflow-x-auto pb-1">
                      {tabs.map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] transition-all ${
                            activeTab === tab.id
                              ? 'bg-champagne-500 text-white'
                              : 'text-ink-500 hover:bg-pearl-100 dark:text-cream-400 dark:hover:bg-ink-900/50'
                          }`}
                        >
                          {tab.icon}
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tab content — scrollable */}
                  <div className="flex-1 overflow-y-auto p-5 md:p-6">
                    <AnimatePresence mode="wait">
                      {activeTab === 'concept' && (
                        <motion.div key="concept" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                          {result.coverImage ? (
                            <img src={result.coverImage} alt={result.concept} className="h-48 w-full rounded-[2px] object-cover md:h-56" />
                          ) : null}
                          <p className="text-sm font-light leading-relaxed text-ink-700 dark:text-cream-300">{result.description}</p>
                          {result.expertTip ? (
                            <div className="rounded-[2px] border border-champagne-300/40 bg-champagne-50/60 p-3 text-sm font-light text-ink-700 dark:border-champagne-700/30 dark:bg-champagne-900/20 dark:text-cream-300">
                              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne-700 dark:text-champagne-400">Expert tip</span>
                              {result.expertTip}
                            </div>
                          ) : null}
                          {result.magazine?.signatureMoments?.length ? (
                            <div className="flex flex-wrap gap-2">
                              {result.magazine.signatureMoments.map((moment) => (
                                <span key={moment} className="rounded-full border border-champagne-300/40 bg-champagne-50/60 px-3 py-1 text-xs font-medium text-champagne-800 dark:border-champagne-700/30 dark:bg-champagne-900/20 dark:text-champagne-300">
                                  {moment}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </motion.div>
                      )}

                      {activeTab === 'editorial' && result.magazine && (
                        <motion.div key="editorial" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                          <div className="rounded-[2px] border border-pearl-200/80 bg-gradient-to-br from-pearl-50 to-champagne-50/50 p-4 dark:from-ink-900/60 dark:to-champagne-950/20">
                            <p className="font-serif text-xl font-light text-ink-900 dark:text-cream-100">{result.magazine.coverTitle}</p>
                            <p className="mt-2 text-sm font-light leading-relaxed text-ink-600 dark:text-cream-400">{result.magazine.editorialIntro}</p>
                          </div>
                          <AccordionSection title={t.studio.organizers} defaultOpen>
                            <ul className="space-y-1.5 text-sm font-light text-ink-700 dark:text-cream-400">
                              {result.magazine.organizers.map((o) => <li key={o}>• {o}</li>)}
                            </ul>
                          </AccordionSection>
                          <AccordionSection title={t.studio.details}>
                            <ul className="space-y-1.5 text-sm font-light text-ink-700 dark:text-cream-400">
                              {result.magazine.details.map((d) => <li key={d}>• {d}</li>)}
                            </ul>
                          </AccordionSection>
                          <AccordionSection title={t.studio.imageIdeas}>
                            <div className="flex flex-wrap gap-2">
                              {result.magazine.imageIdeas.map((idea) => (
                                <span key={idea} className="rounded-full border border-pearl-300/60 px-3 py-1 text-xs font-light text-ink-600 dark:border-cream-400/20 dark:text-cream-400">
                                  {idea}
                                </span>
                              ))}
                            </div>
                            {result.galleryImages?.length ? (
                              <div className="mt-3 grid grid-cols-3 gap-2">
                                {result.galleryImages.slice(0, 3).map((image) => (
                                  <img key={image} src={image} alt={result.concept} className="h-20 w-full rounded-[2px] object-cover" />
                                ))}
                              </div>
                            ) : null}
                            <p className="mt-2 text-xs italic text-ink-400 dark:text-cream-500">{result.magazine.imageCaption}</p>
                          </AccordionSection>
                          {result.magazine.whyChooseUs?.length ? (
                            <AccordionSection title={t.studio.whyUs}>
                              <ul className="space-y-1.5 text-sm font-light text-ink-700 dark:text-cream-400">
                                {result.magazine.whyChooseUs.map((item) => <li key={item}>• {item}</li>)}
                              </ul>
                            </AccordionSection>
                          ) : null}
                        </motion.div>
                      )}

                      {activeTab === 'palette' && (
                        <motion.div key="palette" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {result.colors.map((c) => (
                            <div key={c.hex} className="flex items-center gap-3 rounded-[2px] border border-pearl-200/80 bg-pearl-50/50 p-3 dark:border-cream-400/10 dark:bg-ink-900/40">
                              <button
                                onClick={() => copyHex(c.hex)}
                                className="relative h-12 w-12 shrink-0 rounded-[2px] ring-1 ring-pearl-300/40 transition-transform hover:scale-105"
                                style={{ backgroundColor: c.hex }}
                                title={`${t.studio.copy} ${c.hex}`}
                              >
                                {copied === c.hex && (
                                  <span className="absolute inset-0 flex items-center justify-center bg-ink-900/60">
                                    <Check size={14} className="text-cream-100" />
                                  </span>
                                )}
                              </button>
                              <div className="min-w-0">
                                <p className="flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-cream-100">
                                  {c.name}
                                  <button onClick={() => copyHex(c.hex)} className="text-ink-400 hover:text-champagne-600 dark:text-cream-500 dark:hover:text-champagne-400">
                                    {copied === c.hex ? <Check size={12} /> : <Copy size={12} />}
                                  </button>
                                </p>
                                <p className="truncate text-xs font-light text-ink-500 dark:text-cream-400">{c.usage}</p>
                                <p className="mt-0.5 font-mono text-[11px] text-champagne-700 dark:text-champagne-400">{c.hex}</p>
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}

                      {activeTab === 'budget' && (
                        <motion.div key="budget" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                          {(result.budgetBreakdown?.length ? result.budgetBreakdown : result.budget).map((b) => (
                            <div key={b.category}>
                              <div className="mb-1 flex items-center justify-between text-sm">
                                <span className="font-medium text-ink-800 dark:text-cream-200">{b.category}</span>
                                <span className="font-serif text-base text-champagne-700 dark:text-champagne-300">
                                  {b.amount.toLocaleString('fr-FR')} €
                                  <span className="ml-2 text-xs text-ink-400 dark:text-cream-500">{b.percent ?? b.percentage ?? 0}%</span>
                                </span>
                              </div>
                              {b.details ? <p className="mb-2 text-xs font-light text-ink-500 dark:text-cream-400">{b.details}</p> : null}
                              <div className="h-2 overflow-hidden rounded-full bg-pearl-200/80 dark:bg-ink-900/50">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${b.percent ?? b.percentage ?? 0}%` }}
                                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                  className="h-full rounded-full bg-gradient-to-r from-champagne-500 to-champagne-300"
                                />
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}

                      {activeTab === 'planning' && (
                        <motion.div key="planning" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="relative space-y-4 border-l border-champagne-300/40 pl-5">
                          {(result.timeline?.length ? result.timeline : result.retroplanning).map((p, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.08 }}
                              className="relative"
                            >
                              <span className="absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full bg-champagne-500 ring-4 ring-white dark:ring-ink-800" />
                              <p className="font-serif text-base font-light text-ink-900 dark:text-cream-100">
                                {p.task || p.phase} <span className="text-sm text-champagne-700 dark:text-champagne-400">· {p.period || p.timing}</span>
                              </p>
                              <p className="mt-0.5 text-sm font-light text-ink-500 dark:text-cream-400">{p.description || p.details}</p>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-3 border-t border-pearl-200/80 p-5 sm:flex-row dark:border-cream-400/10 md:p-6">
                    <button
                      onClick={downloadPDF}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-pearl-300/80 bg-white/80 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink-700 transition-all hover:border-champagne-400 hover:text-champagne-700 dark:border-cream-400/30 dark:bg-transparent dark:text-cream-100 dark:hover:text-champagne-300"
                    >
                      <Download size={15} /> {t.studio.download}
                    </button>
                    <button
                      onClick={sendToContact}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-champagne-500 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white transition-all hover:bg-champagne-600"
                    >
                      <Send size={15} /> {t.studio.send}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style>{`
        .slider-luxe {
          -webkit-appearance: none;
          appearance: none;
          height: 4px;
          border-radius: 9999px;
          background: rgba(191, 165, 116, 0.25);
          outline: none;
        }
        .slider-luxe::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #C4A574;
          cursor: pointer;
          border: 3px solid #F8F5F1;
          box-shadow: 0 0 0 1px #C4A574, 0 2px 8px rgba(0,0,0,0.12);
          transition: transform 0.2s;
        }
        .slider-luxe::-webkit-slider-thumb:hover {
          transform: scale(1.15);
        }
        .slider-luxe::-moz-range-thumb {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #C4A574;
          cursor: pointer;
          border: 3px solid #F8F5F1;
          box-shadow: 0 0 0 1px #C4A574;
        }
      `}</style>
    </section>
  );
}
