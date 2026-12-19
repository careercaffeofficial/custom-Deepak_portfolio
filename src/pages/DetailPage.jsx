import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';
import SectionRenderer from '../components/SectionRenderer';

export default function DetailPage({ kind = 'work' }) {
  const { slug } = useParams();
  const { data, applyTheme } = usePortfolio();

  const collection = kind === 'research' ? data?.research || [] : data?.works || [];
  const item = collection.find((x) => x.slug === slug);
  const sections = item?.sections || [];

  const [activeId, setActiveId] = useState(sections[0]?.id || '');

  useEffect(() => {
    applyTheme(item?.theme || (kind === 'research' ? 'research' : 'work'));
  }, [applyTheme, item?.theme, kind]);

  useEffect(() => {
    if (sections[0]?.id) setActiveId(sections[0].id);
  }, [slug, sections]);

  useEffect(() => {
    if (!sections.length) return undefined;
    const onScroll = () => {
      const pos = window.scrollY + 180;
      let current = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && pos >= el.getBoundingClientRect().top + window.scrollY) {
          current = s.id;
        }
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);

  if (!item) {
    return (
      <main className="project-container">
        <section className="page-section">
          <Link to={kind === 'research' ? '/research' : '/work'} className="btn btn-primary">
            ← Back
          </Link>
          <div className="work-empty" style={{ marginTop: '32px' }}>
            <h2 className="heading-2" style={{ marginBottom: '10px' }}>
              Entry not found
            </h2>
            <p className="body-base">This project or article may have been moved or unpublished.</p>
          </div>
        </section>
      </main>
    );
  }

  const backHref = kind === 'research' ? '/research' : '/work';
  const backLabel = kind === 'research' ? 'Back to research' : 'Back to work';
  const email = data?.profile?.email || 'hello@example.com';

  return (
    <div className="page">
      <main className="project-container">
        <section className="page-section">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
            <Link to={backHref} className="btn btn-primary" style={{ background: '#000000', color: '#ffffff', borderColor: '#ffffff' }}>
              ← {backLabel}
            </Link>
            {item.liveUrl && (
              <a href={item.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                View Live App ↗
              </a>
            )}
          </div>

          <div>
            <span className="caption accent-text font-semibold">
              {item.eyebrow}
              {item.readTime ? ` · ${item.readTime}` : ''}
            </span>
            <h1 className="heading-1 font-bold" style={{ margin: '14px 0', maxWidth: '880px' }}>
              {item.title}
            </h1>
            {item.summary && (
              <p className="body-large text-secondary" style={{ maxWidth: '760px' }}>
                {item.summary}
              </p>
            )}
          </div>

          {item.heroImage && (
            <div className="project-hero-image-wrapper">
              <img src={item.heroImage} alt={item.title} className="project-hero-img" />
            </div>
          )}

          {item.infoBar?.length > 0 && (
            <div className="project-info-bar">
              {item.infoBar.map((info, idx) => (
                <div key={idx} className="project-info-item">
                  <span className="info-label">{info.label}</span>
                  <strong>{info.value}</strong>
                  {info.subtext && <span className="info-subtext">{info.subtext}</span>}
                </div>
              ))}
            </div>
          )}

          {item.underNda && (
            <div className="nda-bar">
              <div className="nda-bar-left">
                <h3>Project under NDA</h3>
                <p>Detailed deliverables cannot be shared publicly — please email to request a private walkthrough.</p>
              </div>
              <a
                href={`mailto:${email}?subject=${encodeURIComponent(`${item.title} — Private Walkthrough`)}`}
                className="nda-send-btn"
              >
                Send Email
              </a>
            </div>
          )}

          {sections.length > 0 && (
            <div className="project-layout">
              <nav className="sticky-nav" aria-label="Case study sections">
                <div className="sticky-nav-header">Contents</div>
                {sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className={activeId === s.id ? 'active' : ''}
                  >
                    {s.navLabel || s.title}
                  </a>
                ))}
              </nav>

              <div className="project-content-block">
                {sections.map((s) => (
                  <SectionRenderer key={s.id} section={s} />
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
