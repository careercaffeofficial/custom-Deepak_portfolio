import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';
import WorkExplorer from '../components/WorkExplorer';
import { SocialToolbar } from '../components/SharedChrome';

export default function HomePage() {
  const { data, applyTheme } = usePortfolio();
  const [activeStepId, setActiveStepId] = useState('');

  useEffect(() => {
    applyTheme('home');
  }, [applyTheme]);

  const profile = data?.profile || {};
  const home = data?.home || {};
  const skills = profile.skills || [];
  const steps = home.aiWorkflowSteps || [];

  useEffect(() => {
    if (!activeStepId && steps.length > 0) {
      setActiveStepId(steps[0].id);
    }
  }, [steps, activeStepId]);

  return (
    <div className="page" id="page-home">
      <SocialToolbar />
      <main className="container">
        {/* HERO */}
        <section className="hero-section">
          <div className="hero-grid">
            <div className="hero-intro">
              <h1 className="hero-identity-headline">
                <span className="hih-line1">
                  {profile.headlineLine1} <em>{profile.headlineEm1}</em>
                </span>
                <span className="hih-line2">
                  {profile.headlineLine2} <em>{profile.headlineEm2}</em>
                </span>
              </h1>

              {profile.subheadline && <p className="hero-sub-headline">{profile.subheadline}</p>}

              <div className="hero-actions">
                {profile.heroCtaPrimary && (
                  <Link to="/work" className="btn btn-primary btn-large">
                    {profile.heroCtaPrimary}
                  </Link>
                )}
                {profile.heroCtaSecondary && (
                  <Link to="/about" className="btn btn-secondary btn-large">
                    {profile.heroCtaSecondary}
                  </Link>
                )}
              </div>
            </div>

            {profile.portraitUrl && (
              <div className="portrait-container">
                <div className="portrait">
                  <img src={profile.portraitUrl} alt={profile.fullName || ''} />
                </div>
              </div>
            )}
          </div>

          {/* SKILLS MARQUEE */}
          {skills.length > 0 && (
            <div className="skills-marquee-container">
              <div className="skills-marquee">
                <div className="skills-track">
                  {[...skills, ...skills].map((skill, idx) => (
                    <div key={`${skill}-${idx}`} className="skill-item">
                      <span className="accent-text">✦</span> {skill}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        <div className="section-divider" />

        {/* SELECTED WORK */}
        <section style={{ padding: '16px 0 40px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '28px',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <h2 className="heading-2 font-semibold">{home.selectedWorkHeading}</h2>
            {home.selectedWorkEyebrow && (
              <span className="caption accent-text font-semibold">{home.selectedWorkEyebrow}</span>
            )}
          </div>

          <WorkExplorer includeResearchCards showSort defaultView="cards" />
        </section>

        <div className="section-divider" />

        {/* PHILOSOPHY */}
        <section style={{ padding: '32px 0' }}>
          <div className="philosophy-grid">
            <div>
              <h2 className="heading-3 font-semibold" style={{ marginBottom: '20px' }}>
                {home.philosophyHeading}
              </h2>
              <p className="body-large text-primary" style={{ marginBottom: '20px', fontWeight: 500 }}>
                {home.philosophyLead}
              </p>
              <p className="body-base text-secondary">{home.philosophyBody}</p>
            </div>
            <div className="metrics-container">
              {(home.metrics || []).map((m, idx) => (
                <div key={idx} className="metric-card">
                  <div className="metric-value-row">
                    <span className="display-lg font-bold">{m.value}</span>
                    {m.suffix && <span className="display-lg accent-text font-bold">{m.suffix}</span>}
                  </div>
                  <p className="small text-secondary font-medium">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="section-divider" />

        {/* AI AS DESIGN PARTNER */}
        {steps.length > 0 && (
          <section style={{ padding: '32px 0 40px' }}>
            <h2 className="heading-3 font-semibold" style={{ marginBottom: '14px' }}>
              {home.aiWorkflowHeading}
            </h2>
            <p className="body-base text-secondary" style={{ marginBottom: '36px', maxWidth: '620px' }}>
              {home.aiWorkflowIntro}
            </p>

            <div className="ai-workflow-container">
              {steps.map((step, idx) => {
                const isActive = activeStepId === step.id;
                return (
                  <React.Fragment key={step.id}>
                    <div
                      className={`workflow-step${isActive ? ' active' : ''}`}
                      onClick={() => setActiveStepId(isActive ? '' : step.id)}
                    >
                      <div className="step-icon">{step.stepNumber || idx + 1}</div>
                      <div className="step-content">
                        <strong>{step.shortTitle}</strong>
                      </div>
                      <span className="small">{isActive ? '−' : '+'}</span>
                    </div>
                    {isActive && (
                      <div className="ai-detail-card">
                        <h4>{step.detailTitle}</h4>
                        <p>{step.description}</p>
                        <div className="ai-detail-meta">
                          <span>⏱ Timeline: {step.timeline}</span>
                          <span>👥 Collaborators: {step.collaborators}</span>
                        </div>
                        <div className="ai-progress-dots">
                          {steps.map((_, dIdx) => (
                            <div
                              key={dIdx}
                              className={`ai-progress-dot${dIdx <= idx ? ' filled' : ''}`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
