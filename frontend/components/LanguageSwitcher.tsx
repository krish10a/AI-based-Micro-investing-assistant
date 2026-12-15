'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'HI' },
  { code: 'ta', label: 'TA' },
];

const LanguageSwitcher: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeLang, setActiveLang] = useState('en');

  const handleLanguageChange = (lng: string) => {
    setActiveLang(lng);
    // Locale switching would require i18n routing config.
    // For now we store the preference for when full i18n is wired up.
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred_language', lng);
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex space-x-2">
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          onClick={() => handleLanguageChange(code)}
          className={`px-3 py-1 rounded text-sm font-medium ${
            activeLang === code ? 'bg-white/20 text-white' : 'bg-white/10 text-white/50'
          } hover:bg-white/25 transition-colors`}
          aria-label={`Switch to ${label}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;