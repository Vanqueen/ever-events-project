import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useReveal } from '../lib/useReveal';
import { useApp } from '../lib/AppContext';
import { Quote, Star, ChevronLeft, ChevronRight } from 'lucide-react';

const themeColors: Record<string, string> = {
  Château: 'from-gold-500 to-gold-700',
  Castle: 'from-gold-500 to-gold-700',
  Luxe: 'from-blush-400 to-blush-600',
  Luxury: 'from-blush-400 to-blush-600',
  Bohème: 'from-sage-400 to-sage-600',
  Bohemian: 'from-sage-400 to-sage-600',
  Moderne: 'from-ink-500 to-ink-700',
  Modern: 'from-ink-500 to-ink-700',
};

const reviewImages = [
  'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/169198/pexels-photo-169198.jpeg?auto=compress&cs=tinysrgb&w=400',
];

export default function Testimonials() {
  const { t } = useApp();
  const { ref, visible } = useReveal<HTMLDivElement>();
  const [idx, setIdx] = useState(0);

  const reviews = t.testimonials.reviews;
  const current = reviews[idx];

  useEffect(() => {
    const tm = setInterval(() => setIdx((p) => (p + 1) % reviews.length), 7000);
    return () => clearInterval(tm);
  }, [reviews.length]);

  return (
    <section id="testimonials" className="relative overflow-hidden bg-sage-100/70 py-24 text-ink-900 transition-colors duration-500 dark:bg-sage-800 dark:text-cream-100 md:py-36">
      <div className="grain absolute inset-0 opacity-[0.06] mix-blend-overlay" />
      <div className="absolute -right-32 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-sage-600/30 blur-3xl" />

      <div className="container-luxe relative">
        <div ref={ref} className="mx-auto max-w-4xl text-center">
          <p className={`eyebrow text-gold-600 dark:text-gold-300 ${visible ? 'animate-fade-up' : 'opacity-0'}`}>{t.testimonials.eyebrow}</p>
          <h2
            className={`mt-5 h-display text-4xl text-ink-900 dark:text-cream-100 sm:text-5xl md:text-6xl ${
              visible ? 'animate-fade-up' : 'opacity-0'
            }`}
            style={{ animationDelay: '120ms' }}
          >
            {t.testimonials.title1}
            <br />
            <span className="italic text-gold-600 dark:text-gold-300">{t.testimonials.title2}</span>
          </h2>
        </div>

        <div className="relative mt-16">
          <div className="relative min-h-[340px] md:min-h-[300px]">
            <AnimatePresence mode="wait">
              <motion.figure
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <div className="flex flex-col items-center text-center">
                  <div className={`mb-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${themeColors[current.theme] || 'from-gold-500 to-gold-700'} px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-cream-100`}>
                    {t.testimonials.theme} {current.theme}
                  </div>
                  <Quote size={36} className="text-gold-500/80 dark:text-gold-400/70" />
                  <div className="mt-4 flex gap-1">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} size={14} className="fill-gold-400 text-gold-400" />
                    ))}
                  </div>
                  <blockquote className="mt-6 max-w-3xl text-balance font-serif text-xl font-light leading-relaxed text-ink-800/95 dark:text-cream-100/95 md:text-2xl md:leading-relaxed">
                    « {current.text} »
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <div className="h-12 w-12 overflow-hidden rounded-full ring-2 ring-gold-400/40">
                      <img src={reviewImages[idx % reviewImages.length]} alt={current.name} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                    <div className="text-left">
                      <p className="font-serif text-lg text-ink-900 dark:text-cream-100">{current.name}</p>
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-700 dark:text-cream-300">{current.place}</p>
                    </div>
                  </figcaption>
                </div>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-center gap-6">
            <button
              onClick={() => setIdx((p) => (p - 1 + reviews.length) % reviews.length)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream-400/50 text-ink-700 transition-all hover:border-gold-500 hover:text-gold-600 dark:border-cream-400/40 dark:text-cream-200 dark:hover:border-gold-400 dark:hover:text-gold-300"
              aria-label={t.testimonials.prev}
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex gap-2">
              {reviews.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    idx === i ? 'w-8 bg-gold-400' : 'w-1.5 bg-cream-500/60 dark:bg-cream-400/50'
                  }`}
                  aria-label={`Review ${i + 1}`}
                />
              ))}
            </div>
            <button
              onClick={() => setIdx((p) => (p + 1) % reviews.length)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream-400/50 text-ink-700 transition-all hover:border-gold-500 hover:text-gold-600 dark:border-cream-400/40 dark:text-cream-200 dark:hover:border-gold-400 dark:hover:text-gold-300"
              aria-label={t.testimonials.next}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
