'use client';

import { createContext, ReactNode, useContext, useEffect } from 'react';
import { endpoints, LayoutData, NavItem, Settings } from '@/lib/api';
import { useApi } from '@/lib/hooks';

interface SiteContextValue {
  settings: Settings;
  navigation: { primary: NavItem[]; all: NavItem[] };
  year: number;
  showPlaceholders: boolean;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Fallbacks keep the shell renderable if the API is briefly unavailable,
 * so the site never collapses to a blank page.
 */
const FALLBACK: SiteContextValue = {
  settings: {},
  navigation: {
    primary: [
      { key: 'coffee', label: 'Coffee', href: '/coffee' },
      { key: 'menu', label: 'Menu', href: '/menu' },
      { key: 'about', label: 'Our Story', href: '/about' },
      { key: 'gallery', label: 'Gallery', href: '/gallery' },
      { key: 'visit', label: 'Visit', href: '/visit' },
    ],
    all: [],
  },
  year: new Date().getFullYear(),
  showPlaceholders: true,
  loading: true,
  error: null,
  reload: () => {},
};

const SiteContext = createContext<SiteContextValue>(FALLBACK);

export const useSite = () => useContext(SiteContext);

/** Convenience accessor with a default, since settings are free-form. */
export function useSetting(key: string, fallback = '') {
  const { settings } = useSite();
  return settings[key] ?? fallback;
}

export default function SiteProvider({ children }: { children: ReactNode }) {
  const { data, loading, error, reload } = useApi<LayoutData>(() => endpoints.layout(), []);

  // The accent colour is a site setting; publish it as a CSS variable so
  // the token layer's var(--accent) references resolve everywhere.
  useEffect(() => {
    const accent = data?.settings?.accent;
    if (accent) document.documentElement.style.setProperty('--accent', accent);
  }, [data?.settings?.accent]);

  const value: SiteContextValue = {
    settings: data?.settings ?? FALLBACK.settings,
    navigation: data?.navigation ?? FALLBACK.navigation,
    year: data?.year ?? FALLBACK.year,
    showPlaceholders: data?.showPlaceholders ?? true,
    loading,
    error,
    reload,
  };

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
