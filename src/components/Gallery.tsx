import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useReveal } from '../lib/useReveal';
import { useApp } from '../lib/AppContext';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

type AmbianceKey = 'all' | 'boheme' | 'chateau' | 'moderne' | 'luxe';

const images = [
  { src: 'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'boheme', titleFr: 'Arches & bouquets sauvages', titleEn: 'Arches & wild bouquets' },
  { src: 'https://images.pexels.com/photos/265722/pexels-photo-265722.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'chateau', titleFr: 'Vœux sous le ciel', titleEn: 'Vows under the sky' },
  { src: 'https://images.pexels.com/photos/169198/pexels-photo-169198.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'luxe', titleFr: 'Table dressée', titleEn: 'Dressed table' },
  { src: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'moderne', titleFr: 'Lumière & lin', titleEn: 'Light & linen' },
  { src: 'https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'boheme', titleFr: "L'instant tendre", titleEn: 'The tender moment' },
  { src: 'https://images.pexels.com/photos/313706/pexels-photo-313706.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'chateau', titleFr: 'La promesse', titleEn: 'The promise' },
  { src: 'https://images.pexels.com/photos/1691987/pexels-photo-1691987.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'luxe', titleFr: 'Le banquet', titleEn: 'The banquet' },
  { src: 'https://images.pexels.com/photos/1721934/pexels-photo-1721934.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'moderne', titleFr: 'Composition florale', titleEn: 'Floral composition' },
  { src: 'https://images.pexels.com/photos/2253842/pexels-photo-2253842.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'boheme', titleFr: 'Cérémonie en pleine nature', titleEn: 'Outdoor ceremony' },
  { src: 'https://images.pexels.com/photos/256737/pexels-photo-256737.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'chateau', titleFr: 'Grand escalier', titleEn: 'Grand staircase' },
  { src: 'https://images.pexels.com/photos/2253879/pexels-photo-2253879.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'moderne', titleFr: 'Minimal & raffiné', titleEn: 'Minimal & refined' },
  { src: 'https://images.pexels.com/photos/1024984/pexels-photo-1024984.jpeg?auto=compress&cs=tinysrgb&w=1200', catKey: 'luxe', titleFr: 'Ciel étoilé', titleEn: 'Starlit sky' },
];

export default function Gallery() {
  const { t, lang } = useApp();
  const { ref, visible } = useReveal<HTMLDivElement>();
  const [filter, setFilter] = useState<AmbianceKey>('all');
  const [lightbox, setLightbox] = useState<number | null>(null);

  const filters: { key: AmbianceKey; label: string }[] = [
    { key: 'all', label: t.gallery.filters.all },
    { key: 'boheme', label: t.gallery.filters.boheme },
    { key: 'chateau', label: t.gallery.filters.chateau },
    { key: 'moderne', label: t.gallery.filters.moderne },
    { key: 'luxe', label: t.gallery.filters.luxe },
  ];

  const filtered = useMemo(
    () => (filter === 'all' ? images : images.filter((img) => img.catKey === filter)),
    [filter]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox((p) => (p === null ? p : (p + 1) % filtered.length));
      if (e.key === 'ArrowLeft') setLightbox((p) => (p === null ? p : (p - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox, filtered.length]);

  return (
    <section id="gallery" className="relative bg-pearl-100 py-24 transition-colors duration-500 dark:bg-ink-900 md:py-36">
      <div className="container-luxe">
        <div ref={ref} className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className={`eyebrow ${visible ? 'animate-fade-up' : 'opacity-0'}`}>{t.gallery.eyebrow}</p>
            <h2
              className={`mt-5 h-display text-4xl text-ink-900 dark:text-cream-100 sm:text-5xl md:text-6xl ${
                visible ? 'animate-fade-up' : 'opacity-0'
              }`}
              style={{ animationDelay: '120ms' }}
            >
              {t.gallery.title1}
              <br />
              <span className="italic text-gold-600 dark:text-gold-400">{t.gallery.title2}</span>
            </h2>
          </div>
          <p
            className={`max-w-sm text-base font-light leading-relaxed text-cream-700 dark:text-cream-400 ${
              visible ? 'animate-fade-up' : 'opacity-0'
            }`}
            style={{ animationDelay: '240ms' }}
          >
            {t.gallery.desc}
          </p>
        </div>

        {/* Filters */}
        <div className="mb-10 flex flex-wrap gap-3">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-500 ${
                filter === f.key
                  ? 'bg-ink-900 text-cream-100 dark:bg-cream-100 dark:text-ink-900'
                  : 'border border-cream-400 text-cream-700 hover:border-ink-900 hover:text-ink-900 dark:border-cream-400/30 dark:text-cream-300 dark:hover:border-cream-100 dark:hover:text-cream-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((img, i) => (
              <motion.button
                key={img.src}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setLightbox(i)}
                className={`group relative overflow-hidden rounded-[2px] ${
                  i % 5 === 0 ? 'row-span-2 aspect-[3/4]' : 'aspect-square'
                }`}
              >
                <img
                  src={img.src}
                  alt={lang === 'fr' ? img.titleFr : img.titleEn}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-ink-900/0 transition-colors duration-500 group-hover:bg-ink-900/45" />
                <div className="absolute inset-0 flex flex-col justify-end p-5 opacity-0 transition-all duration-500 group-hover:opacity-100">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-300">
                    {filters.find((f) => f.key === img.catKey)?.label}
                  </p>
                  <p className="mt-1 font-serif text-xl font-light text-cream-100">
                    {lang === 'fr' ? img.titleFr : img.titleEn}
                  </p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-900/90 backdrop-blur-md animate-fade-in"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute right-6 top-6 text-cream-100/80 transition-colors hover:text-white"
            onClick={() => setLightbox(null)}
            aria-label={t.gallery.close}
          >
            <X size={28} />
          </button>
          <button
            className="absolute left-6 top-1/2 -translate-y-1/2 text-cream-100/70 transition-colors hover:text-white"
            onClick={(e) => { e.stopPropagation(); setLightbox((p) => (p === null ? p : (p - 1 + filtered.length) % filtered.length)); }}
            aria-label={t.gallery.prev}
          >
            <ChevronLeft size={36} />
          </button>
          <figure className="max-h-[85vh] max-w-4xl px-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={filtered[lightbox].src}
              alt={lang === 'fr' ? filtered[lightbox].titleFr : filtered[lightbox].titleEn}
              className="max-h-[78vh] w-full rounded-[2px] object-contain animate-scale-in"
            />
            <figcaption className="mt-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-300">
                {filters.find((f) => f.key === filtered[lightbox].catKey)?.label}
              </p>
              <p className="mt-1 font-serif text-xl font-light text-cream-100">
                {lang === 'fr' ? filtered[lightbox].titleFr : filtered[lightbox].titleEn}
              </p>
            </figcaption>
          </figure>
          <button
            className="absolute right-6 top-1/2 -translate-y-1/2 text-cream-100/70 transition-colors hover:text-white"
            onClick={(e) => { e.stopPropagation(); setLightbox((p) => (p === null ? p : (p + 1) % filtered.length)); }}
            aria-label={t.gallery.next}
          >
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </section>
  );
}
