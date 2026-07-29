import { useState } from 'react';
import { useReveal } from '../lib/useReveal';
import { submitContact } from '../lib/api';
import { useApp } from '../lib/AppContext';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Loader2, Palette } from 'lucide-react';

type Status = 'idle' | 'loading' | 'success' | 'error';

function readPrefill(lang: string): string {
  try {
    const raw = sessionStorage.getItem('everafter_studio_data');
    if (raw) {
      const data = JSON.parse(raw);
      if (lang === 'fr') {
        const parts = [
          `Concept : ${data.concept || ''}`,
          `Budget : ${data.budget || ''}`,
          `Invités : ${data.guests || ''}`,
          `Palette : ${(data.colors || []).join(', ')}`,
        ].filter(Boolean);
        return `Bonjour,\n\nJe reviens vers vous après avoir utilisé le Studio de Création IA. Voici les éléments générés :\n\n${parts.join('\n')}\n\nJ'aimerais en discuter lors d'un rendez-vous.\n\nMerci`;
      }
      const parts = [
        `Concept: ${data.concept || ''}`,
        `Budget: ${data.budget || ''}`,
        `Guests: ${data.guests || ''}`,
        `Palette: ${(data.colors || []).join(', ')}`,
      ].filter(Boolean);
      return `Hello,\n\nI'm reaching out after using the AI Creation Studio. Here are the generated elements:\n\n${parts.join('\n')}\n\nI'd love to discuss this during a meeting.\n\nThank you`;
    }
  } catch {
    /* noop */
  }
  return '';
}

export default function Contact() {
  const { t, lang } = useApp();
  const { ref, visible } = useReveal<HTMLDivElement>();
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [prefilled, setPrefilled] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      phone: String(fd.get('phone') || '').trim() || null,
      wedding_date: String(fd.get('wedding_date') || '') || null,
      guests: fd.get('guests') ? Number(fd.get('guests')) : null,
      message: String(fd.get('message') || '').trim(),
    };

    if (!payload.name || !payload.email || !payload.message) {
      setStatus('error');
      setErrorMsg(t.contact.errorRequired);
      return;
    }

    const { error } = await submitContact(payload);
    if (error) {
      setStatus('error');
      setErrorMsg(t.contact.errorGeneric);
      return;
    }
    setStatus('success');
    form.reset();
    sessionStorage.removeItem('everafter_studio_data');
  };

  const prefillMessage = () => {
    const msg = readPrefill(lang);
    if (msg) {
      const ta = document.getElementById('contact-message') as HTMLTextAreaElement | null;
      if (ta) {
        ta.value = msg;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        setPrefilled(true);
      }
    }
  };

  return (
    <section id="contact" className="relative bg-pearl-100 py-24 transition-colors duration-500 dark:bg-ink-900 md:py-36">
      <div className="container-luxe">
        <div ref={ref} className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Left */}
          <div className="lg:col-span-5">
            <p className={`eyebrow ${visible ? 'animate-fade-up' : 'opacity-0'}`}>{t.contact.eyebrow}</p>
            <h2
              className={`mt-5 h-display text-4xl text-ink-900 dark:text-cream-100 sm:text-5xl md:text-6xl ${
                visible ? 'animate-fade-up' : 'opacity-0'
              }`}
              style={{ animationDelay: '120ms' }}
            >
              {t.contact.title1}
              <br />
              <span className="italic text-gold-600 dark:text-gold-400">{t.contact.title2}</span>
            </h2>
            <p
              className={`mt-6 max-w-md text-lg font-light leading-relaxed text-ink-700 dark:text-cream-300 ${
                visible ? 'animate-fade-up' : 'opacity-0'
              }`}
              style={{ animationDelay: '240ms' }}
            >
              {t.contact.desc}
            </p>

            <div
              className={`mt-10 space-y-5 ${visible ? 'animate-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '360ms' }}
            >
              <a href="mailto:quenumeliette@gmail.com" className="flex items-center gap-4 text-ink-800 transition-colors hover:text-gold-600 dark:text-cream-200 dark:hover:text-gold-300">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-200 text-ink-700 dark:bg-ink-800 dark:text-cream-300">
                  <Mail size={18} />
                </span>
                <span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.25em] text-cream-700 dark:text-cream-500">{t.contact.email}</span>
                  quenumeliette@gmail.com
                </span>
              </a>
              <a href="tel:+33180000000" className="flex items-center gap-4 text-ink-800 transition-colors hover:text-gold-600 dark:text-cream-200 dark:hover:text-gold-300">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-200 text-ink-700 dark:bg-ink-800 dark:text-cream-300">
                  <Phone size={18} />
                </span>
                <span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.25em] text-cream-700 dark:text-cream-500">{t.contact.phone}</span>
                  +33 1 80 00 00 00
                </span>
              </a>
              <div className="flex items-center gap-4 text-ink-800 dark:text-cream-200">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-200 text-ink-700 dark:bg-ink-800 dark:text-cream-300">
                  <MapPin size={18} />
                </span>
                <span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.25em] text-cream-700 dark:text-cream-500">{t.contact.atelier}</span>
                  12 rue Saint-Honoré, 75001 Paris
                </span>
              </div>
            </div>

            <div
              className={`mt-10 rounded-[2px] border border-gold-300/50 bg-gold-50/60 p-5 dark:border-gold-400/20 dark:bg-gold-900/10 ${visible ? 'animate-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '480ms' }}
            >
              <div className="flex items-start gap-3">
                <Palette size={18} className="mt-0.5 shrink-0 text-gold-600 dark:text-gold-400" />
                <div>
                  <p className="text-sm font-semibold text-ink-900 dark:text-cream-100">{t.contact.studioHintTitle}</p>
                  <p className="mt-1 text-sm font-light text-ink-700 dark:text-cream-300">{t.contact.studioHintDesc}</p>
                  <a href="#studio" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600 hover:text-gold-700 dark:text-gold-400 dark:hover:text-gold-300">
                    {t.contact.studioHintCta}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right — form */}
          <div className="lg:col-span-7">
            <div
              className={`relative rounded-[2px] border border-cream-300 bg-cream-50 p-8 shadow-sm dark:border-ink-700 dark:bg-ink-800 md:p-12 ${
                visible ? 'animate-scale-in' : 'opacity-0'
              }`}
            >
              {prefilled && (
                <div className="mb-5 flex items-center gap-3 rounded bg-gold-50 px-4 py-3 text-sm text-gold-700 dark:bg-gold-900/20 dark:text-gold-300">
                  <Palette size={16} />
                  {t.contact.prefillNotice}
                </div>
              )}
              {status === 'success' ? (
                <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                  <CheckCircle2 size={56} className="text-sage-500" />
                  <h3 className="mt-6 font-serif text-3xl font-light text-ink-900 dark:text-cream-100">{t.contact.successTitle}</h3>
                  <p className="mt-3 max-w-sm text-ink-600 dark:text-cream-400">{t.contact.successDesc}</p>
                  <button
                    onClick={() => { setStatus('idle'); setPrefilled(false); }}
                    className="btn-outline mt-8"
                  >
                    {t.contact.successCta}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="label-mini">{t.contact.name} <span className="text-blush-500">*</span></label>
                      <input name="name" type="text" required className="input-line" />
                    </div>
                    <div>
                      <label className="label-mini">{t.contact.emailLabel} <span className="text-blush-500">*</span></label>
                      <input name="email" type="email" required className="input-line" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="label-mini">{t.contact.phoneLabel}</label>
                      <input name="phone" type="tel" className="input-line" />
                    </div>
                    <div>
                      <label className="label-mini">{t.contact.dateLabel}</label>
                      <input name="wedding_date" type="date" className="input-line" />
                    </div>
                  </div>
                  <div>
                    <label className="label-mini">{t.contact.guestsLabel}</label>
                    <input name="guests" type="number" min={1} placeholder={t.contact.placeholderGuests} className="input-line" />
                  </div>
                  <div>
                    <label className="label-mini">{t.contact.messageLabel} <span className="text-blush-500">*</span></label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      placeholder={t.contact.placeholderMessage}
                      className="w-full resize-none border-b border-cream-400 bg-transparent py-3 font-sans text-ink-900 placeholder:text-cream-500 focus:border-gold-500 focus:outline-none focus:ring-0 dark:border-cream-400/30 dark:text-cream-100 dark:placeholder:text-cream-500/60"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={prefillMessage}
                    className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600 transition-colors hover:text-gold-700 dark:text-gold-400 dark:hover:text-gold-300"
                  >
                    <Palette size={14} />
                    {t.contact.prefill}
                  </button>

                  {status === 'error' && (
                    <div className="flex items-center gap-3 rounded bg-blush-50 px-4 py-3 text-sm text-blush-700 dark:bg-blush-900/20 dark:text-blush-300">
                      <AlertCircle size={18} />
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="btn-gold w-full disabled:opacity-60"
                  >
                    {status === 'loading' ? (
                      <><Loader2 size={16} className="animate-spin" />{t.contact.sending}</>
                    ) : (
                      <><Send size={15} />{t.contact.submit}</>
                    )}
                  </button>
                  <p className="text-center text-[11px] font-medium uppercase tracking-[0.2em] text-cream-700 dark:text-cream-500">
                    {t.contact.privacy}
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
