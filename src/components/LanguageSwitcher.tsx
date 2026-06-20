'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/navigation';
import { useTransition } from 'react';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleLanguageChange = (nextLocale: 'tr' | 'en' | 'ru') => {
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  };

  const languages = [
    { code: 'tr', label: 'TR', flag: '🇹🇷' },
    { code: 'en', label: 'EN', flag: '🇬🇧' },
    { code: 'ru', label: 'RU', flag: '🇷🇺' }
  ];

  return (
    <div className="flex items-center space-x-1 bg-black/60 border border-white/10 rounded-full p-1 backdrop-blur-md">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => handleLanguageChange(lang.code as any)}
          disabled={isPending}
          className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-300 ${
            locale === lang.code
              ? 'bg-[#FF1E1E] text-white shadow-[0_0_10px_rgba(255,30,30,0.4)]'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <span className="mr-1">{lang.flag}</span>
          <span>{lang.label}</span>
        </button>
      ))}
    </div>
  );
}
