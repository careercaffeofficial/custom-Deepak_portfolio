import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import { CustomCursor, Lightbox, ReadingProgress, ScrollTopButton } from './components/SharedChrome';
import HomePage from './pages/HomePage';
import WorkPage from './pages/WorkPage';
import AboutPage from './pages/AboutPage';
import ResearchPage from './pages/ResearchPage';
import DetailPage from './pages/DetailPage';
import AdminPage from './pages/admin/AdminPage';

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { loading, error } = usePortfolio();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#110d1a',
          color: '#ffffff',
          fontFamily: 'var(--font-display)',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          fontSize: '13px',
        }}
      >
        Loading Portfolio…
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ paddingTop: '120px' }}>
        <div className="admin-card">
          <h2 className="heading-2" style={{ marginBottom: '8px' }}>
            Connection Error
          </h2>
          <p className="body-base">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ScrollToTopOnRoute />
      <CustomCursor />
      <ReadingProgress />
      <CommandPalette />
      <Lightbox />
      {!isAdminRoute && <Navbar />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/work/:slug" element={<DetailPage kind="work" />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/research/:slug" element={<DetailPage kind="research" />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <ScrollTopButton />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PortfolioProvider>
        <AppShell />
      </PortfolioProvider>
    </BrowserRouter>
  );
}
