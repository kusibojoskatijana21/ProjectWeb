import { createContext, useContext, useState, ReactNode } from 'react';
import { Lang, getTranslation, Translation } from '../lib/i18n';

interface LanguageContextType {
  lang: Lang;
  t: Translation;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('mk');
  const toggleLang = () => setLang(prev => (prev === 'mk' ? 'en' : 'mk'));
  const t = getTranslation(lang);

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLang must be used within LanguageProvider');
  return context;
}
