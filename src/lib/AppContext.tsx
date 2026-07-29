import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { translations, type Lang } from './i18n';

type Theme = 'light' | 'dark';

type AppContextType = {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (typeof translations)[Lang];
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('everafter-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('everafter-lang');
      if (saved === 'fr' || saved === 'en') return saved;
      return navigator.language.startsWith('en') ? 'en' : 'fr';
    }
    return 'fr';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('everafter-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('everafter-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleTheme = () => setTheme((p) => (p === 'dark' ? 'light' : 'dark'));
  const setLang = (l: Lang) => setLangState(l);
  const toggleLang = () => setLangState((p) => (p === 'fr' ? 'en' : 'fr'));

  return (
    <AppContext.Provider
      value={{ theme, toggleTheme, lang, setLang, toggleLang, t: translations[lang] }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
