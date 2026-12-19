import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

export default function WorkExplorer({
  includeResearchCards = false,
  showSort = true,
  defaultView = 'cards',
}) {
  const { data, openLightbox } = usePortfolio();
  const navigate = useNavigate();

  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_work_view');
      if (saved === 'cards' || saved === 'list') return saved;
    } catch {
      // ignore storage errors
    }
    return defaultView;
  });

  useEffect(() => {
    const closeMenu = (e) => {
      if (!e.target.closest('.sort-select-wrap')) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

  const handleViewChange = (mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('pf_work_view', mode);
    } catch {
      // ignore
    }
  };

  const items = useMemo(() => {
    const works = (data?.works || []).map((w) => ({
      ...w,
      kind: 'work',
      href: `/work/${w.slug}`,
      ctaLabel: 'View case study',
    }));

    const research = includeResearchCards
      ? (data?.research || []).map((r) => ({
          ...r,
          kind: 'research',
          category: r.category ? `uiux ${r.category}` : 'uiux',
          tags: [r.category || 'UX Research', 'Research'],
          coverImage: r.heroImage,
          href: `/research/${r.slug}`,
          ctaLabel: 'View research',
        }))
      : [];

    const combined = [...works, ...research];

    const filtered =
      filter === 'all'
        ? combined
        : combined.filter((item) => (item.category || '').split(/\s+/).includes(filter));

    return filtered.sort((a, b) => {
      if (sortBy === 'featured') {
        const fa = a.featured ? 1 : 0;
        const fb = b.featured ? 1 : 0;
        if (fa !== fb) return fb - fa;
      }
      const ta = Date.parse(a.date || '2000-01-01') || 0;
      const tb = Date.parse(b.date || '2000-01-01') || 0;
      return sortBy === 'oldest' ? ta - tb : tb - ta;
    });
  }, [data, includeResearchCards, filter, sortBy]);

  const graphics = data?.graphics || [];

  return (
    <div>
      <div className="work-controls">
        <div className="work-tabs" role="tablist" aria-label="Work categories">
          {[
            { key: 'all', label: 'All Work' },
            { key: 'uiux', label: 'UI/UX Design' },
            { key: 'development', label: 'Development' },
            { key: 'graphic', label: 'Graphic Design' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`work-tab${filter === tab.key ? ' active' : ''}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {showSort && filter !== 'graphic' && (
            <div className="project-sortbar" aria-label="Project sorting controls">
              <label htmlFor="projectSort">Sort by:</label>
              <div className="sort-select-wrap">
                <button
                  id="projectSort"
                  className="sort-select"
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={sortMenuOpen}
                  onClick={() => setSortMenuOpen((o) => !o)}
                >
                  <span>
                    {sortBy === 'newest' ? 'Newest' : sortBy === 'oldest' ? 'Oldest' : 'Featured'}
                  </span>
                  <svg className="select-caret" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </button>
                {sortMenuOpen && (
                  <div className="sort-menu" role="listbox" aria-label="Sort projects">
                    {[
                      { key: 'newest', label: 'Newest' },
                      { key: 'oldest', label: 'Oldest' },
                      { key: 'featured', label: 'Featured' },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        role="option"
                        aria-selected={sortBy === opt.key}
                        className={`sort-option${sortBy === opt.key ? ' active' : ''}`}
                        onClick={() => {
                          setSortBy(opt.key);
                          setSortMenuOpen(false);
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {filter !== 'graphic' && (
            <div className="view-mode-toggle" role="group" aria-label="Project view toggle">
              <button
                type="button"
                className={`view-option${viewMode === 'cards' ? ' active' : ''}`}
                aria-label="Cards view"
                aria-pressed={viewMode === 'cards'}
                onClick={() => handleViewChange('cards')}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="4" />
                  <rect x="14" y="11" width="7" height="10" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
              </button>
              <button
                type="button"
                className={`view-option${viewMode === 'list' ? ' active' : ''}`}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                onClick={() => handleViewChange('list')}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="5" />
                  <rect x="3" y="10" width="18" height="5" />
                  <rect x="3" y="17" width="18" height="5" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {filter === 'graphic' ? (
        <div className="graphic-grid-panel">
          <div style={{ marginBottom: '28px' }}>
            <h2 className="heading-2 font-semibold" style={{ marginBottom: '10px' }}>
              Graphic Design
            </h2>
            <p className="body-base text-secondary" style={{ maxWidth: '560px' }}>
              Posters, visual explorations, and digital artwork. Click any piece to view full screen.
            </p>
          </div>
          {graphics.length === 0 ? (
            <div className="work-empty">
              <p className="body-large text-secondary">No graphic design items yet.</p>
            </div>
          ) : (
            <div className="graphic-grid">
              {graphics.map((item, idx) => (
                <div
                  key={item.id}
                  className={`graphic-item${
                    item.span === 'tall'
                      ? ' graphic-item--tall'
                      : item.span === 'wide'
                        ? ' graphic-item--wide'
                        : ''
                  }`}
                  onClick={() =>
                    openLightbox(
                      graphics.map((g) => ({
                        imageUrl: g.imageUrl,
                        title: g.title,
                        subtitle: g.category,
                      })),
                      idx
                    )
                  }
                >
                  {item.imageUrl && <img src={item.imageUrl} alt={item.title} />}
                  <div className="graphic-overlay">
                    <span>{item.title}</span>
                    <small>{item.category}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : items.length === 0 ? (
        <div className="work-empty">
          <p className="body-large text-secondary">No projects in this category yet.</p>
        </div>
      ) : (
        <div id="workCards" data-view={viewMode}>
          {items.map((item) => (
            <div
              key={`${item.kind}-${item.id}`}
              className="work-card"
              onClick={() => navigate(item.href)}
            >
              <div className="case-card-content">
                <div className="case-card-meta-row">
                  <span className="caption accent-text font-semibold">{item.eyebrow}</span>
                  {item.readTime && <span className="caption text-tertiary">{item.readTime}</span>}
                  {item.featured && <span className="badge-recommended">✦ Recommended</span>}
                </div>
                <h3 className="heading-3 font-semibold" style={{ marginBottom: '12px' }}>
                  {item.title}
                </h3>
                <p className="body-base" style={{ marginBottom: '16px' }}>
                  {item.summary}
                </p>
                <div className="case-meta">
                  {(item.tags || []).map((tag, idx) => (
                    <span key={`${tag}-${idx}`} className="meta-tag">
                      {tag}
                    </span>
                  ))}
                  {item.underNda && <span className="meta-tag">Under NDA</span>}
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: 'auto' }}>
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Live App ↗
                    </a>
                  )}
                  <Link
                    to={item.href}
                    className="card-cta"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.ctaLabel}
                  </Link>
                </div>
              </div>
              <div className="case-image-wrapper">
                <div className="case-image">
                  {item.coverImage && (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      style={item.underNda ? { filter: 'blur(6px)', opacity: 0.6 } : undefined}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
