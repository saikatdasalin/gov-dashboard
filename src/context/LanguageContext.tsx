import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type Language = 'en' | 'bn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app-language');
    return (saved as Language) || 'en';
  });

  // Dynamic dictionary to store fetched translations
  const [dictionary, setDictionary] = useState<Record<string, string>>(() => {
    const savedDict = localStorage.getItem('app-dictionary-bn');
    return savedDict ? JSON.parse(savedDict) : {};
  });

  // Track pending translations to avoid duplicate requests
  const [pending] = useState(new Set<string>());

  useEffect(() => {
    localStorage.setItem('app-language', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('app-dictionary-bn', JSON.stringify(dictionary));
  }, [dictionary]);

  const translate = useCallback(async (text: string) => {
    if (!text || language === 'en' || dictionary[text] || pending.has(text)) return;

    pending.add(text);
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=bn&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      const data = await response.json();

      const translatedText = data[0].map((item: any) => item[0]).join('');

      setDictionary(prev => ({
        ...prev,
        [text]: translatedText
      }));
    } catch (error) {
      console.error('Translation error:', error);
    } finally {
      // Small delay before removing from pending to prevent rapid refetches
      setTimeout(() => pending.delete(text), 100);
    }
  }, [language, dictionary, pending]);

  const t = (text: string): string => {
    if (language === 'en' || !text) return text;

    if (dictionary[text]) {
      return dictionary[text];
    }

    // If not in dictionary, trigger background translation
    translate(text);
    return text; // Return original while loading
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
