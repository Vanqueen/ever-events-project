import { useApp } from '../lib/AppContext';
import { Instagram, Facebook, Heart } from 'lucide-react';

export default function Footer() {
  const { t } = useApp();

  const navLinks = [
    { label: t.nav.about, href: '#about' },
    { label: t.nav.services, href: '#services' },
    { label: t.nav.studio, href: '#studio' },
    { label: t.nav.gallery, href: '#gallery' },
    { label: t.nav.testimonials, href: '#testimonials' },
    { label: t.nav.contact, href: '#contact' },
  ];

  return (
    <footer className="relative bg-ink-900 pt-20 text-cream-200 transition-colors duration-500">
      <div className="container-luxe">
        <div className="grid grid-cols-1 gap-12 border-b border-ink-700/60 pb-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-3xl font-light text-cream-100">
              Ever<span className="text-gold-500">After</span> Events
            </p>
            <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-cream-400">
              {t.footer.tagline}
            </p>
            <div className="mt-6 flex gap-3">
              <a href="#" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-700 text-cream-300 transition-all hover:border-gold-500 hover:text-gold-400">
                <Instagram size={17} />
              </a>
              <a href="#" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-700 text-cream-300 transition-all hover:border-gold-500 hover:text-gold-400">
                <Facebook size={17} />
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-gold-500">{t.footer.nav}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="link-underline text-cream-300 transition-colors hover:text-cream-50">{item.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-gold-500">{t.footer.atelier}</p>
            <address className="mt-5 not-italic text-sm leading-relaxed text-cream-300">
              12 rue Saint-Honoré<br />
              75001 Paris, France<br />
              <a href="mailto:bonjour@everafter.events" className="link-underline text-cream-200 hover:text-cream-50">bonjour@everafter.events</a><br />
              <a href="tel:+33180000000" className="link-underline text-cream-200 hover:text-cream-50">+33 1 80 00 00 00</a>
            </address>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 py-8 text-xs text-cream-500 md:flex-row">
          <p>© {new Date().getFullYear()} Ever After Events. {t.footer.rights}</p>
          <p className="flex items-center gap-2">
            {t.footer.madeWith} <Heart size={12} className="fill-blush-400 text-blush-400" /> {t.footer.madeFor}
          </p>
        </div>
      </div>
    </footer>
  );
}
