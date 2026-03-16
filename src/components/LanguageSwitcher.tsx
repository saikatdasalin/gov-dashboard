import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'bn' : 'en');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="relative inline-flex h-8 w-16 appearance-none items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 flex-shrink-0"
      style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}
      aria-label={t("Toggle language")}
    >
      <span
        className={`absolute left-1 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold shadow-sm transition-transform duration-300 ease-in-out ${
          language === 'bn' ? 'translate-x-[30px]' : 'translate-x-0'
        }`}
        style={{ 
          backgroundColor: "var(--color-primary)",
          color: "var(--color-bg)"
        }}
      >
        {language === 'en' ? 'EN' : 'BN'}
      </span>
      <div className="flex w-full justify-between px-2 text-[10px] font-bold" style={{ color: "var(--color-text-secondary)" }}>
        <span>EN</span>
        <span>BN</span>
      </div>
    </button>
  );
};
