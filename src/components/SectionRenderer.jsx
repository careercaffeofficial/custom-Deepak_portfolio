import React from 'react';

export default function SectionRenderer({ section }) {
  const blocks = section.blocks || [];

  return (
    <section id={section.id} className="project-content-section">
      <h2 className="case-section-title">{section.title}</h2>
      {section.body && (
        <p className="body-large text-secondary" style={{ marginBottom: '20px', whiteSpace: 'pre-line' }}>
          {section.body}
        </p>
      )}

      {blocks.map((block, idx) => {
        if (block.type === 'image' && block.imageUrl) {
          return (
            <div key={idx} className="cs-mockup-frame">
              <img src={block.imageUrl} alt={block.caption || section.title} />
              {block.caption && (
                <p className="small" style={{ marginTop: '12px' }}>
                  {block.caption}
                </p>
              )}
            </div>
          );
        }

        if (block.type === 'callout') {
          return (
            <div key={idx} className="cs-callout">
              {block.title && <h4>{block.title}</h4>}
              <p className="body-base">{block.text}</p>
            </div>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={idx} className="project-list">
              {(block.items || []).map((li, liIdx) => (
                <li key={liIdx}>{li}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'metrics') {
          return (
            <div key={idx} className="cs-metrics-grid">
              {(block.items || []).map((m, mIdx) => (
                <div key={mIdx} className="metric-card">
                  <div className="insight-stat font-bold">{m.value}</div>
                  <p className="small text-secondary font-medium">{m.label}</p>
                </div>
              ))}
            </div>
          );
        }

        if (block.type === 'table') {
          return (
            <div key={idx} style={{ overflowX: 'auto' }}>
              <table className="cs-table">
                {block.headers?.length > 0 && (
                  <thead>
                    <tr>
                      {block.headers.map((h, hIdx) => (
                        <th key={hIdx}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {(block.rows || []).map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return null;
      })}
    </section>
  );
}
