import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

export default function Footer() {
  const { data } = usePortfolio();
  const profile = data?.profile || {};
  const works = (data?.works || []).slice(0, 6);

  return (
    <footer className="footer-pro">
      <div className="container">
        <div className="footer-cta-row">
          <div>
            <span className="footer-eyebrow">{profile.roleEyebrow || 'Open to opportunities'}</span>
            <h2 className="footer-cta-heading">
              {profile.footerHeadline || "Let's build something"}
              <br />
              <span className="footer-cta-accent">{profile.footerAccent || 'remarkable together.'}</span>
            </h2>
          </div>
          <div className="footer-cta-actions">
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="btn btn-primary btn-large">
                Say Hello ↗
              </a>
            )}
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-large"
              >
                View Resume
              </a>
            )}
          </div>
        </div>

        <div className="footer-rule" />

        <div className="footer-main-grid">
          <div>
            <div className="footer-logo-pro">{profile.fullName || profile.brandName || 'Portfolio'}</div>
            <p className="footer-bio">{profile.footerBio}</p>
            {profile.availabilityText && (
              <div className="footer-status-pill">
                <span className="status-dot" />
                <span>{profile.availabilityText}</span>
              </div>
            )}
          </div>

          <div className="footer-col">
            <p className="footer-col-title">Navigation</p>
            <NavLink to="/" end className={({ isActive }) => `footer-link-pro${isActive ? ' footer-link-active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/work" className={({ isActive }) => `footer-link-pro${isActive ? ' footer-link-active' : ''}`}>
              Work
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `footer-link-pro${isActive ? ' footer-link-active' : ''}`}>
              About
            </NavLink>
            <NavLink to="/research" className={({ isActive }) => `footer-link-pro${isActive ? ' footer-link-active' : ''}`}>
              Research
            </NavLink>
            <Link to="/admin" className="footer-link-pro">
              Admin Panel ↗
            </Link>
          </div>

          <div className="footer-col">
            <p className="footer-col-title">Work</p>
            {works.map((w) => (
              <Link key={w.id} to={`/work/${w.slug}`} className="footer-link-pro">
                {w.title}
              </Link>
            ))}
          </div>

          <div className="footer-col">
            <p className="footer-col-title">Connect</p>
            {(profile.socials || []).map((s, idx) => (
              <a
                key={`${s.label}-${idx}`}
                href={s.url}
                className="footer-link-pro"
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.label} ↗
              </a>
            ))}
            {profile.resumeUrl && (
              <a href={profile.resumeUrl} className="footer-link-pro" target="_blank" rel="noopener noreferrer">
                Resume ↗
              </a>
            )}
          </div>
        </div>

        <div className="footer-bottom-pro">
          <span>
            © {new Date().getFullYear()} {profile.fullName || 'Portfolio'} · All rights reserved
          </span>
          <span>{profile.locationText || ''}</span>
        </div>
      </div>
    </footer>
  );
}
