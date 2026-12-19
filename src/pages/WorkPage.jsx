import React, { useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import WorkExplorer from '../components/WorkExplorer';

export default function WorkPage() {
  const { applyTheme } = usePortfolio();

  useEffect(() => {
    applyTheme('work');
  }, [applyTheme]);

  return (
    <div className="page" id="page-work">
      <main className="container">
        <section className="page-section">
          <h1 className="heading-1" style={{ marginBottom: '16px' }}>
            Selected Work
          </h1>
          <p className="body-large text-secondary" style={{ marginBottom: '44px', maxWidth: '620px' }}>
            Case studies covering B2B SaaS product design, full-stack tooling, design systems, and visual work.
          </p>

          <WorkExplorer includeResearchCards={false} showSort defaultView="list" />
        </section>
      </main>
    </div>
  );
}
