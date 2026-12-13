import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { LocalizedText, Locale, Money } from '@/domain/types';
import { strings, type Strings } from './strings';

interface I18n {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  t: Strings;
  /** Picks the current language from catalog text. */
  pick: (text: LocalizedText) => string;
  money: (value: Money) => string;
  date: (iso: string) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18n | null>(null);
const STORAGE_KEY = 'sdt.locale';

function initialLocale(): Locale {
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param === 'ar' || param === 'en') return param;
  return readSaved() === 'ar' ? 'ar' : 'en';
}

// Storage can be missing or throw (private mode, sandboxed embeds).
function readSaved(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function I18nProvider({ children, locale: forced }: { children: ReactNode; locale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(() => forced ?? initialLocale());
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.title = strings[locale].appName;
  }, [locale, dir]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Language still switches for this visit.
    }
  }, []);

  const value = useMemo<I18n>(() => {
    const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return {
      locale,
      dir,
      t: strings[locale],
      pick: (text) => text[locale] || text.en,
      money: (value) => `${locale === 'ar' ? 'د.أ' : value.currency} ${value.amount.toFixed(2)}`,
      date: (iso) => dateFormat.format(new Date(`${iso}T00:00:00`)),
      setLocale,
    };
  }, [locale, dir, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
