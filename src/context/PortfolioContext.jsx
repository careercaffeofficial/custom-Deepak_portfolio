import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchPortfolio } from '../api/client';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commandOpen, setCommandOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState({ open: false, items: [], index: 0 });

  const load = useCallback(async (includeDrafts = false) => {
    try {
      setError('');
      const payload = await fetchPortfolio(includeDrafts);
      setData(payload);
    } catch (err) {
      setError(err.message || 'Could not load portfolio');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  const applyTheme = useCallback(
    (themeKey) => {
      const root = document.documentElement;
      const presets = data?.themePresets || {};
      const preset = presets[themeKey] || presets.home;
      root.setAttribute('data-theme', 'dark');
      root.setAttribute('data-project', themeKey || 'home');
      if (preset) {
        root.style.setProperty('--bg-primary', preset.bgPrimary);
        root.style.setProperty('--bg-secondary', preset.bgSecondary);
        root.style.setProperty('--bg-surface', preset.bgSurface);
        root.style.setProperty('--bg-subtle', preset.bgSubtle);
        root.style.setProperty('--card-bg', preset.cardBg);
        root.style.setProperty('--accent-purple', preset.accentPurple);
      }
    },
    [data]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (data?.profile?.siteTitle) {
      document.title = data.profile.siteTitle;
    }
  }, [data?.profile?.siteTitle]);

  const openLightbox = useCallback((items, index = 0) => {
    setLightboxState({ open: true, items, index });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState((prev) => ({ ...prev, open: false }));
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        setData,
        loading,
        error,
        reload: load,
        applyTheme,
        commandOpen,
        setCommandOpen,
        lightboxState,
        setLightboxState,
        openLightbox,
        closeLightbox,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
