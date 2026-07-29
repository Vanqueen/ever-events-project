import { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { useApp } from '../lib/AppContext';

export default function Hero() {
  const { t } = useApp();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const tm = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(tm);
  }, []);

  return (
    <section id="hero" className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
      <div className="absolute inset-0">
        <div
          className="h-full w-full bg-cover bg-center animate-ken-burns"
          style={{
            backgroundImage:
              "url('https://images.pexels.com/photos/265722/pexels-photo-265722.jpeg?auto=compress&cs=tinysrgb&w=1920')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-900/55 via-ink-900/30 to-ink-900/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-900/40 to-transparent" />
      </div>

      <div className="grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />

      <div className="container-luxe relative z-10 flex h-full flex-col justify-center">
        <div className="max-w-3xl">
          <p
            className={`eyebrow text-gold-300 transition-all duration-1000 ${
              loaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {t.hero.eyebrow}
          </p>
          <h1
            className={`mt-6 h-display text-balance text-5xl text-cream-100 sm:text-6xl md:text-7xl lg:text-[5.5rem] transition-all duration-1000 delay-150 ${
              loaded ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
            }`}
          >
            {t.hero.title1}
            <br />
            {t.hero.title2}
            <br />
            <span className="italic text-gold-300">{t.hero.title3}</span>
          </h1>
          <p
            className={`mt-8 max-w-xl text-lg font-light leading-relaxed text-cream-100/90 transition-all duration-1000 delay-300 ${
              loaded ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
            }`}
          >
            {t.hero.desc}
          </p>
          <div
            className={`mt-10 flex flex-col gap-4 sm:flex-row sm:items-center transition-all duration-1000 delay-500 ${
              loaded ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
            }`}
          >
            <a href="#contact" className="btn-gold">{t.hero.cta1}</a>
            <a
              href="#gallery"
              className="inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-cream-100/90 transition-colors hover:text-white"
            >
              {t.hero.cta2}
            </a>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div className="flex flex-col items-center gap-2 text-cream-100/70">
          <span className="text-[10px] uppercase tracking-[0.3em]">{t.hero.scroll}</span>
          <ArrowDown size={16} className="animate-float-slow" />
        </div>
      </div>

      <div className="absolute bottom-8 right-8 z-10 hidden lg:block">
        <p className="rotate-90 origin-bottom-right text-[10px] uppercase tracking-[0.35em] text-cream-100/60">
          {t.hero.side}
        </p>
      </div>
    </section>
  );
}
