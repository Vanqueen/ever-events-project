import { motion } from 'motion/react';
import { useReveal } from '../lib/useReveal';
import { useApp } from '../lib/AppContext';
import { Check, ArrowRight } from 'lucide-react';

const formulaImages = [
  'https://images.pexels.com/photos/169198/pexels-photo-169198.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1721934/pexels-photo-1721934.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/265722/pexels-photo-265722.jpeg?auto=compress&cs=tinysrgb&w=800',
];

export default function Services() {
  const { t } = useApp();
  const { ref, visible } = useReveal<HTMLDivElement>();

  return (
    <section id="services" className="relative bg-pearl-100 py-24 text-ink-900 transition-colors duration-500 dark:bg-ink-900 dark:text-cream-100 md:py-36">
      <div className="container-luxe">
        <div ref={ref} className="mb-16 max-w-2xl">
          <p className={`eyebrow text-gold-400 ${visible ? 'animate-fade-up' : 'opacity-0'}`}>{t.services.eyebrow}</p>
          <h2
            className={`mt-5 h-display text-4xl text-cream-100 sm:text-5xl md:text-6xl ${
              visible ? 'animate-fade-up' : 'opacity-0'
            }`}
            style={{ animationDelay: '120ms' }}
          >
            {t.services.title1}
            <br />
            <span className="italic text-gold-300">{t.services.title2}</span>
          </h2>
          <p
            className={`mt-6 text-lg font-light leading-relaxed text-cream-400/80 ${
              visible ? 'animate-fade-up' : 'opacity-0'
            }`}
            style={{ animationDelay: '240ms' }}
          >
            {t.services.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {t.services.formulas.map((f, i) => (
            <motion.article
              key={f.num}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className={`group relative flex flex-col overflow-hidden rounded-[2px] border shadow-[0_20px_60px_rgba(0,0,0,0.18)] ${
                i === 1 ? 'border-gold-400/30 bg-cream-100 text-ink-900 dark:bg-cream-200' : 'border-cream-400/20 bg-white/80 text-ink-900 dark:border-cream-400/10 dark:bg-[#221a14] dark:text-cream-100'
              }`}
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={formulaImages[i]}
                  alt={f.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                />
                <div className={`absolute inset-0 ${i === 1 ? 'bg-cream-900/30' : 'bg-black/55'}`} />
                <span className="absolute left-5 top-4 font-serif text-4xl font-light text-gold-300/90">{f.num}</span>
              </div>

              <div className="flex flex-1 flex-col p-7">
                <p className={`text-[10px] font-medium uppercase tracking-[0.25em] ${i === 1 ? 'text-gold-600' : 'text-gold-500 dark:text-gold-400'}`}>
                  {f.tagline}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-light">{f.name}</h3>
                <p className={`mt-3 text-sm font-light leading-relaxed ${i === 1 ? 'text-ink-700' : 'text-ink-700 dark:text-cream-400/80'}`}>
                  {f.desc}
                </p>

                <div className="mt-6 flex items-baseline gap-2 border-t border-current/15 pt-5">
                  <span className="font-serif text-4xl font-light">{f.price}</span>
                  <span className={`text-xs font-medium uppercase tracking-[0.15em] ${i === 1 ? 'text-cream-700' : 'text-ink-600 dark:text-cream-500'}`}>
                    {f.note}
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {f.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3 text-sm font-light">
                      <Check size={15} className={`mt-0.5 shrink-0 ${i === 1 ? 'text-gold-600' : 'text-gold-400'}`} />
                      <span className={i === 1 ? 'text-ink-700' : 'text-ink-700 dark:text-cream-300/90'}>{feat}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href="#contact"
                  className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] transition-all duration-500 ${
                    i === 1
                      ? 'bg-ink-900 text-cream-100 hover:bg-gold-600 hover:text-ink-900'
                      : 'border border-cream-400/30 bg-ink-900/5 text-ink-800 hover:border-gold-400 hover:bg-gold-400/10 hover:text-gold-700 dark:bg-white/5 dark:text-cream-100 dark:hover:text-gold-300'
                  }`}
                >
                  {t.services.cta}
                  <ArrowRight size={14} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        <p className="mt-10 text-center text-sm font-light text-cream-500">{t.services.footer}</p>
      </div>
    </section>
  );
}
