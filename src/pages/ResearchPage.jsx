import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

export default function ResearchPage() {
  const { data, applyTheme } = usePortfolio();
  const navigate = useNavigate();

  useEffect(() => {
    applyTheme('research');
  }, [applyTheme]);

  const home = data?.home || {};
  const research = data?.research || [];
  const stats = data?.researchStats || [];

  return (
    <div className="page" id="page-research">
      <main className="container">
        <section className="page-section">
          <div className="reading-width">
            <h1 className="heading-1" style={{ marginBottom: '16px' }}>
              {home.researchPageTitle}
            </h1>
            {home.researchPageSubtitle && (
              <p className="body-large text-secondary" style={{ marginBottom: '52px' }}>
                {home.researchPageSubtitle}
              </p>
            )}

            {research.length === 0 ? (
              <div className="work-empty">
                <p className="body-large text-secondary">No research articles published yet.</p>
              </div>
            ) : (
              research.map((item) => (
                <div
                  key={item.id}
                  className="research-card"
                  onClick={() => navigate(`/research/${item.slug}`)}
                >
                  <span className="caption accent-text font-semibold">{item.eyebrow}</span>
                  <h3 className="heading-3 font-semibold" style={{ margin: '10px 0' }}>
                    {item.title}
                  </h3>
                  <p className="body-base text-secondary" style={{ marginBottom: '14px' }}>
                    {item.summary}
                  </p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="small text-tertiary">{item.readTime}</span>
                    <span>·</span>
                    <span className="small text-tertiary">{item.category}</span>
                  </div>
                </div>
              ))
            )}

            <div className="divider" />

            <div className="research-stats-grid">
              {stats.map((st, idx) => (
                <div key={idx} className="research-stat-card">
                  <div className="insight-stat font-bold">{st.value}</div>
                  <p className="small text-secondary font-semibold">{st.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
