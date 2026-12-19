import React, { useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import WorkExplorer from '../components/WorkExplorer';

export default function WorkPage() {
  const { data, applyTheme } = usePortfolio();
  const home = data?.home || {};

  useEffect(() => {
    applyTheme('work');
  }, [applyTheme]);

  return (
    <div className="page" id="page-work">
      <main className="container">
        <section className="page-section">
          <h1 className="heading-1" style={{ marginBottom: '16px' }}>
            {home.workPageTitle}
          </h1>
          {home.workPageSubtitle && (
            <p className="body-large text-secondary" style={{ marginBottom: '44px', maxWidth: '620px' }}>
              {home.workPageSubtitle}
            </p>
          )}

          <WorkExplorer includeResearchCards={false} showSort defaultView="list" />
        </section>
      </main>
    </div>
  );
}
