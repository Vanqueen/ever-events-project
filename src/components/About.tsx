import { motion } from 'motion/react';
import { useReveal } from '../lib/useReveal';
import { useApp } from '../lib/AppContext';

export default function About() {
  const { t } = useApp();
  const { ref, visible } = useReveal<HTMLDivElement>();

  const stats = [
    { value: '320+', label: t.about.stat1 },
    { value: '11', label: t.about.stat2 },
    { value: '48', label: t.about.stat3 },
    { value: '100%', label: t.about.stat4 },
  ];

  return (
    <section id="about" className="relative bg-pearl-100 py-24 transition-colors duration-500 dark:bg-ink-900 md:py-36">
      <div className="container-luxe">
        {/* Narrative intro */}
        <div ref={ref} className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
          <div className={`relative lg:col-span-6 ${visible ? 'animate-scale-in' : 'opacity-0'}`}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2px]">
              <img
                src="https://images.pexels.com/photos/313706/pexels-photo-313706.jpeg?auto=compress&cs=tinysrgb&w=900"
                alt="Wedding ceremony"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/30 to-transparent" />
            </div>
            <div className="absolute -bottom-10 -right-6 hidden aspect-square w-44 overflow-hidden rounded-[2px] border-8 border-cream-100 shadow-xl dark:border-ink-900 md:block lg:w-56">
              <img
                src="https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Floral detail"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -left-6 top-6 h-24 w-px bg-gold-400" />
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <p className={`eyebrow ${visible ? 'animate-fade-up' : 'opacity-0'}`}>{t.about.eyebrow}</p>
            <h2
              className={`mt-5 h-display text-4xl text-ink-900 dark:text-cream-100 sm:text-5xl md:text-6xl ${
                visible ? 'animate-fade-up' : 'opacity-0'
              }`}
              style={{ animationDelay: '120ms' }}
            >
              {t.about.title1}
              <br />
              <span className="italic text-gold-600 dark:text-gold-400">{t.about.title2}</span>
            </h2>
            <div
              className={`mt-7 space-y-5 text-lg font-light leading-relaxed text-ink-700 dark:text-cream-300 ${
                visible ? 'animate-fade-up' : 'opacity-0'
              }`}
              style={{ animationDelay: '240ms' }}
            >
              <p>{t.about.p1}</p>
              <p>{t.about.p2}</p>
            </div>

            <div
              className={`mt-10 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-cream-400 pt-8 dark:border-ink-700 sm:grid-cols-4 ${
                visible ? 'animate-fade-up' : 'opacity-0'
              }`}
              style={{ animationDelay: '360ms' }}
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="font-serif text-4xl font-light text-ink-900 dark:text-cream-100">{s.value}</p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-cream-700 dark:text-cream-400">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Team */}
        <div className="mt-28 md:mt-36">
          <div className="mb-14 text-center">
            <p className="eyebrow">{t.about.teamEyebrow}</p>
            <h3 className="mt-4 h-display text-3xl text-ink-900 dark:text-cream-100 sm:text-4xl md:text-5xl">
              {t.about.teamTitle1} <span className="italic text-gold-600 dark:text-gold-400">{t.about.teamTitle2}</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {t.about.members.map((m, i) => (
              <motion.article
                key={m.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="group"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-[2px]">
                  <img
                    src={
                      [
                        'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=600',
                        'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=600',
                        'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=600',
                        'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=600',
                      ][i]
                    }
                    alt={m.name}
                    loading="lazy"
                    className="h-full w-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-gold-300">
                      {m.role}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-light text-cream-100">{m.name}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm font-light leading-relaxed text-ink-600 dark:text-cream-400">{m.bio}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
