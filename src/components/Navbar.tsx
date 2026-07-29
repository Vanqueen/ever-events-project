import { useEffect, useState } from 'react';
import { Menu, X, Moon, Sun, Globe } from 'lucide-react';
import { useApp } from '../lib/AppContext';

export default function Navbar() {
  const { t, theme, toggleTheme, lang, toggleLang } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const links = [
    { label: t.nav.home, href: '#hero' },
    { label: t.nav.about, href: '#about' },
    { label: t.nav.services, href: '#services' },
    { label: t.nav.studio, href: '#studio' },
    { label: t.nav.gallery, href: '#gallery' },
    { label: t.nav.testimonials, href: '#testimonials' },
    // { label: t.nav.contact, href: '#contact' },
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
          scrolled
            ? 'bg-cream-100/85 backdrop-blur-xl border-b border-cream-300 py-3 dark:bg-ink-900/85 dark:border-ink-700/60'
            : 'bg-transparent py-6'
        }`}
      >
        <nav className="container-luxe flex items-center justify-between">
          <a
            href="#hero"
            className={`group flex items-center gap-3 transition-colors duration-500 ${
              scrolled ? 'text-ink-900 dark:text-cream-100' : 'text-ink-50'
            }`}
          >
            <span className="font-serif text-2xl font-medium tracking-tight">
              Ever<span className="text-gold-500">After</span>
            </span>
            <span
              className={`hidden text-[10px] uppercase tracking-[0.3em] sm:inline transition-colors duration-500 ${
                scrolled ? 'text-cream-700 dark:text-cream-400' : 'text-ink-200'
              }`}
            >
              Events
            </span>
          </a>

          <ul className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={`link-underline text-xs font-medium uppercase tracking-[0.2em] transition-colors duration-500 ${
                    scrolled
                      ? 'text-ink-700 hover:text-ink-900 dark:text-cream-300 dark:hover:text-cream-100'
                      : 'text-ink-100 hover:text-white'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <button
              onClick={toggleLang}
              className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-300 ${
                scrolled
                  ? 'text-ink-700 hover:bg-ink-100 dark:text-cream-300 dark:hover:bg-ink-800'
                  : 'text-ink-100 hover:bg-white/10'
              }`}
              aria-label="Switch language"
            >
              <Globe size={14} />
              {lang.toUpperCase()}
            </button>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
                scrolled
                  ? 'text-ink-700 hover:bg-ink-100 dark:text-cream-300 dark:hover:bg-ink-800'
                  : 'text-ink-100 hover:bg-white/10'
              }`}
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <a
              href="#contact"
              className={`hidden rounded-full px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] transition-all duration-500 lg:inline-flex ${
                scrolled
                  ? 'bg-ink-900 text-cream-100 hover:bg-gold-600 hover:text-ink-900 dark:bg-cream-100 dark:text-ink-900 dark:hover:bg-gold-500'
                  : 'bg-ink-50/15 text-ink-50 backdrop-blur-md ring-1 ring-ink-50/30 hover:bg-ink-50 hover:text-ink-900'
              }`}
            >
              {t.nav.cta}
            </a>

            <button
              onClick={() => setOpen(true)}
              className={`lg:hidden ${scrolled ? 'text-ink-900 dark:text-cream-100' : 'text-ink-50'}`}
              aria-label={t.nav.openMenu}
            >
              <Menu size={26} />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden transition-all duration-500 ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute right-0 top-0 h-full w-[82%] max-w-sm bg-cream-100 shadow-2xl transition-transform duration-500 dark:bg-ink-800 ${
            open ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-cream-300 px-6 py-5 dark:border-ink-700">
            <span className="font-serif text-xl font-medium text-ink-900 dark:text-cream-100">
              Ever<span className="text-gold-500">After</span>
            </span>
            <div className="flex items-center gap-3">
              <button onClick={toggleLang} className="text-xs font-bold uppercase tracking-[0.15em] text-ink-700 dark:text-cream-300" aria-label="Switch language">
                <Globe size={18} />
              </button>
              <button onClick={toggleTheme} className="text-ink-700 dark:text-cream-300" aria-label="Toggle dark mode">
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button onClick={() => setOpen(false)} aria-label={t.nav.closeMenu} className="text-ink-700 dark:text-cream-300">
                <X size={24} />
              </button>
            </div>
          </div>
          <ul className="flex flex-col px-6 py-6">
            {links.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-cream-300/70 py-5 font-serif text-2xl font-light text-ink-800 transition-colors hover:text-gold-600 dark:border-ink-700 dark:text-cream-200 dark:hover:text-gold-300"
                >
                  <span className="mr-3 text-xs font-sans text-gold-500">0{i + 1}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="px-6 pt-4">
            <a href="#contact" onClick={() => setOpen(false)} className="btn-gold w-full">
              {t.nav.cta}
            </a>
          </div>
          <p className="absolute bottom-6 left-0 right-0 text-center text-xs uppercase tracking-[0.25em] text-cream-600 dark:text-cream-500">
            {t.nav.tagline}
          </p>
        </div>
      </div>
    </>
  );
}
