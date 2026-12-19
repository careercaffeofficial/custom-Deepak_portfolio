import React, { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import RadarChart from '../components/RadarChart';

const SECTIONS = [
  { id: 'bio', label: 'Biography' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'designProfileSection', label: 'Design Profile' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'sketchbook', label: 'Sketchbook' },
];

export default function AboutPage() {
  const { data, applyTheme, openLightbox } = usePortfolio();
  const [activeId, setActiveId] = useState('bio');

  useEffect(() => {
    applyTheme('about');
  }, [applyTheme]);

  useEffect(() => {
    const onScroll = () => {
      const pos = window.scrollY + 180;
      let current = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && pos >= el.getBoundingClientRect().top + window.scrollY) {
          current = s.id;
        }
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const about = data?.about || {};
  const sketches = about.sketches || [];
  const portraitSrc = about.portraitUrl || data?.profile?.portraitUrl || '';

  return (
    <div className="page" id="page-about">
      <main className="container" style={{ paddingTop: '110px' }}>
        <div className="project-layout about-layout">
          <nav className="sticky-nav" aria-label="About sections">
            <div className="sticky-nav-header">{about.pageTitle}</div>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={activeId === s.id ? 'active' : ''}
              >
                {s.label}
              </a>
            ))}
          </nav>

          <div className="project-content-block">
            <section id="bio" className="project-content-section">
              <h1 className="case-section-title" style={{ marginBottom: '24px' }}>
                {about.pageTitle}
              </h1>
              {portraitSrc && (
                <div className="portrait-container" style={{ width: '260px', height: '320px', marginBottom: '28px' }}>
                  <div className="portrait" style={{ width: '100%', height: '100%' }}>
                    <img src={portraitSrc} alt={data?.profile?.fullName || ''} />
                  </div>
                </div>
              )}
              <p className="body-large text-primary" style={{ marginBottom: '18px', fontWeight: 500 }}>
                {about.bioLead}
              </p>
              <p className="body-base text-secondary">{about.bioBody}</p>
            </section>

            <section id="capabilities" className="project-content-section">
              <h2 className="case-section-title">{about.capabilitiesHeading}</h2>
              <div className="capabilities-grid">
                {(about.capabilities || []).map((cap, idx) => (
                  <div key={`${cap}-${idx}`} className="capability-item">
                    <span style={{ color: '#facc15' }}>✦</span>
                    <span>{cap}</span>
                  </div>
                ))}
              </div>
            </section>

            <section id="designProfileSection" className="project-content-section">
              <h2 className="case-section-title">{about.radarHeading}</h2>
              <p className="body-base text-secondary" style={{ marginBottom: '28px' }}>
                {about.radarSubtitle}
              </p>
              <RadarChart competencies={about.competencies || []} />
            </section>

            <section id="experience" className="project-content-section">
              <h2 className="case-section-title">{about.experienceHeading}</h2>
              {(about.experience || []).map((exp) => (
                <div key={exp.id} className="timeline-item">
                  <div className="timeline-header">
                    <h4 className="font-semibold text-primary" style={{ fontSize: '17px' }}>
                      {exp.role}
                    </h4>
                    <span className="small font-semibold" style={{ color: '#facc15' }}>
                      {exp.period}
                    </span>
                  </div>
                  <p className="small text-secondary" style={{ marginTop: '8px', lineHeight: 1.65 }}>
                    {exp.description}
                  </p>
                </div>
              ))}
            </section>

            <section id="education" className="project-content-section">
              <h2 className="case-section-title">{about.educationHeading}</h2>
              {(about.education || []).map((edu) => (
                <div key={edu.id} className="timeline-item">
                  <div className="timeline-header">
                    <h4 className="font-semibold text-primary" style={{ fontSize: '17px' }}>
                      {edu.degree}
                    </h4>
                    <span className="small font-semibold" style={{ color: '#facc15' }}>
                      {edu.period}
                    </span>
                  </div>
                  <p className="small text-secondary" style={{ marginTop: '8px', lineHeight: 1.65 }}>
                    {edu.description}
                  </p>
                </div>
              ))}
            </section>

            <section id="sketchbook" className="project-content-section">
              <h2 className="case-section-title">{about.sketchbookTitle}</h2>
              <div style={{ marginBottom: '24px' }}>
                <p className="body-large text-primary" style={{ marginBottom: '10px', fontWeight: 600 }}>
                  {about.sketchbookLead}
                </p>
                <p className="body-base text-secondary">{about.sketchbookBody}</p>
              </div>

              <div className="sketch-grid">
                {sketches.map((sk, idx) => (
                  <figure
                    key={sk.id}
                    className={`sketch${sk.featured ? ' sketch-featured' : ''}`}
                    onClick={() =>
                      openLightbox(
                        sketches.map((item) => ({
                          imageUrl: item.imageUrl,
                          title: item.title,
                          subtitle: item.caption,
                        })),
                        idx
                      )
                    }
                  >
                    {sk.imageUrl && <img src={sk.imageUrl} alt={sk.title} />}
                    <figcaption>{sk.title}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
