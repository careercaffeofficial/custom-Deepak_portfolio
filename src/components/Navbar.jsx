import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

export default function Navbar() {
  const { data, setCommandOpen } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const brand = data?.profile?.brandName || 'PORTFOLIO';
  const resumeUrl = data?.profile?.resumeUrl;

  const navClass = ({ isActive }) => (isActive ? 'active' : '');

  return (
    <>
      <div
        className={`mobile-menu-overlay${mobileOpen ? ' active' : ''}`}
        onClick={() => setMobileOpen(false)}
      />
      <div className={`mobile-menu${mobileOpen ? ' active' : ''}`}>
        <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>
          Home
        </NavLink>
        <NavLink to="/work" className={navClass} onClick={() => setMobileOpen(false)}>
          Work
        </NavLink>
        <NavLink to="/about" className={navClass} onClick={() => setMobileOpen(false)}>
          About
        </NavLink>
        <NavLink to="/research" className={navClass} onClick={() => setMobileOpen(false)}>
          Research
        </NavLink>
        <NavLink to="/admin" className={navClass} onClick={() => setMobileOpen(false)}>
          Admin Panel
        </NavLink>
        {resumeUrl && (
          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" onClick={() => setMobileOpen(false)}>
            Resume ↗
          </a>
        )}
      </div>

      <nav className={`nav${scrolled ? ' scrolled' : ''}`} id="navbar">
        <div className="nav-inner">
          <div className="nav-logo" onClick={() => navigate('/')}>
            <span className="logo-text">{brand}</span>
          </div>

          <button
            className="mobile-menu-btn"
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div className="nav-links">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            <NavLink to="/work" className={navClass}>
              Work
            </NavLink>
            <NavLink to="/about" className={navClass}>
              About
            </NavLink>
            <NavLink to="/research" className={navClass}>
              Research
            </NavLink>
            {resumeUrl ? (
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="nav-resume-pill">
                Resume ↗
              </a>
            ) : (
              <NavLink to="/admin" className="nav-resume-pill">
                Admin ↗
              </NavLink>
            )}
            <span
              className="command-badge"
              onClick={() => setCommandOpen(true)}
              title="Open Command Palette (⌘K)"
            >
              ⌘K
            </span>
          </div>
        </div>
      </nav>
    </>
  );
}
