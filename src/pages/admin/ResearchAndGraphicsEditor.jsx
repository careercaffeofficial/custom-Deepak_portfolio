import React, { useState } from 'react';
import ImageUploader from '../../components/ImageUploader';

function slugify(str) {
  return (str || 'research-article')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function GraphicsEditor({ graphics, setGraphics, onNotify }) {
  const addGraphic = () => {
    setGraphics([
      {
        id: `gfx-${Date.now()}`,
        title: 'New Visual Artwork',
        category: 'Photoshop · 2026',
        imageUrl: '/placeholders/graphic-1.svg',
        span: 'normal',
      },
      ...graphics,
    ]);
  };

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <div>
          <h3 className="heading-3">Graphic Design Gallery ({graphics.length})</h3>
          <p className="small">Appears when visitors select the "Graphic Design" tab on Home or Work.</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={addGraphic}>
          + Add Artwork
        </button>
      </div>

      {graphics.map((item, idx) => (
        <div
          key={item.id}
          style={{ border: '1px solid rgba(255,255,255,0.14)', padding: '16px', marginBottom: '14px' }}
        >
          <div className="admin-grid-3">
            <div className="admin-field">
              <label>Title</label>
              <input
                className="admin-input"
                value={item.title}
                onChange={(e) =>
                  setGraphics(graphics.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                }
              />
            </div>
            <div className="admin-field">
              <label>Tool / Year</label>
              <input
                className="admin-input"
                value={item.category}
                onChange={(e) =>
                  setGraphics(graphics.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))
                }
              />
            </div>
            <div className="admin-field">
              <label>Masonry Span</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  className="admin-select"
                  value={item.span || 'normal'}
                  onChange={(e) =>
                    setGraphics(graphics.map((x, i) => (i === idx ? { ...x, span: e.target.value } : x)))
                  }
                >
                  <option value="normal">Normal (1×1)</option>
                  <option value="tall">Tall (1×2)</option>
                  <option value="wide">Wide (2×1)</option>
                </select>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setGraphics(graphics.filter((_, i) => i !== idx))}
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
          <ImageUploader
            label="Artwork Image"
            value={item.imageUrl}
            onChange={(url) =>
              setGraphics(graphics.map((x, i) => (i === idx ? { ...x, imageUrl: url } : x)))
            }
            onNotify={onNotify}
          />
        </div>
      ))}
    </div>
  );
}

export function ResearchEditor({
  research,
  setResearch,
  researchStats,
  setResearchStats,
  themePresets = {},
  onNotify,
}) {
  const [selectedId, setSelectedId] = useState(research[0]?.id || '');
  const selected = research.find((r) => r.id === selectedId) || research[0] || null;

  const updateItem = (id, patch) => {
    setResearch(research.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addArticle = () => {
    const item = {
      id: `res-${Date.now()}`,
      slug: `research-note-${Date.now().toString().slice(-4)}`,
      title: 'New UX Research Article',
      eyebrow: 'UX Research · 2026',
      readTime: '8 min read',
      category: 'Product Strategy',
      summary: 'Summarize your research question, methodology, and findings.',
      heroImage: '/placeholders/case-navy.svg',
      theme: 'research',
      date: new Date().toISOString().slice(0, 10),
      published: true,
      infoBar: [
        { label: 'Role', value: 'UX Researcher', subtext: 'Teardown' },
        { label: 'Read Time', value: '8 min', subtext: 'Article' },
      ],
      sections: [
        {
          id: 'overview',
          navLabel: 'Overview',
          title: 'Key Findings',
          body: 'Write your analysis here.',
          blocks: [],
        },
      ],
    };
    setResearch([item, ...research]);
    setSelectedId(item.id);
  };

  return (
    <div>
      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="heading-3">Research Page Stats</h3>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setResearchStats([...researchStats, { value: '10+', label: 'New Metric' }])}
          >
            + Add Stat
          </button>
        </div>
        <div className="admin-grid-2">
          {researchStats.map((st, idx) => (
            <div key={idx} style={{ border: '1px solid rgba(255,255,255,0.14)', padding: '12px' }}>
              <div className="admin-field">
                <label>Stat Value</label>
                <input
                  className="admin-input"
                  value={st.value}
                  onChange={(e) =>
                    setResearchStats(
                      researchStats.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x))
                    )
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Label</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    className="admin-input"
                    value={st.label}
                    onChange={(e) =>
                      setResearchStats(
                        researchStats.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                      )
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setResearchStats(researchStats.filter((_, i) => i !== idx))}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px', alignItems: 'start' }}>
        <div className="admin-card" style={{ padding: '16px' }}>
          <div className="admin-card-header">
            <strong style={{ fontSize: '13px', textTransform: 'uppercase' }}>
              Articles ({research.length})
            </strong>
            <button type="button" className="btn btn-primary btn-sm" onClick={addArticle}>
              + New
            </button>
          </div>
          {research.map((r) => (
            <div
              key={r.id}
              onClick={() => setSelectedId(r.id)}
              style={{
                padding: '10px 12px',
                border: '1px solid',
                borderColor: selected?.id === r.id ? '#ffffff' : 'rgba(255,255,255,0.14)',
                background: selected?.id === r.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                cursor: 'pointer',
                marginBottom: '8px',
              }}
            >
              <strong style={{ fontSize: '13px', display: 'block' }}>{r.title}</strong>
              <span className="small">{r.category}</span>
            </div>
          ))}
        </div>

        {selected && (
          <div className="admin-card">
            <div className="admin-card-header">
              <h3 className="heading-3">Edit Research Article</h3>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  const next = research.filter((r) => r.id !== selected.id);
                  setResearch(next);
                  setSelectedId(next[0]?.id || '');
                }}
              >
                Delete
              </button>
            </div>

            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Title</label>
                <input
                  className="admin-input"
                  value={selected.title}
                  onChange={(e) => updateItem(selected.id, { title: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Slug (/research/{selected.slug})</label>
                <input
                  className="admin-input"
                  value={selected.slug}
                  onChange={(e) => updateItem(selected.id, { slug: slugify(e.target.value) })}
                />
              </div>
            </div>

            <div className="admin-grid-3">
              <div className="admin-field">
                <label>Eyebrow</label>
                <input
                  className="admin-input"
                  value={selected.eyebrow}
                  onChange={(e) => updateItem(selected.id, { eyebrow: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Category</label>
                <input
                  className="admin-input"
                  value={selected.category}
                  onChange={(e) => updateItem(selected.id, { category: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Read Time</label>
                <input
                  className="admin-input"
                  value={selected.readTime}
                  onChange={(e) => updateItem(selected.id, { readTime: e.target.value })}
                />
              </div>
            </div>

            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Theme Preset</label>
                <select
                  className="admin-select"
                  value={selected.theme || 'research'}
                  onChange={(e) => updateItem(selected.id, { theme: e.target.value })}
                >
                  {Object.entries(themePresets).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="admin-field" style={{ justifyContent: 'flex-end' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selected.published !== false}
                    onChange={(e) => updateItem(selected.id, { published: e.target.checked })}
                  />
                  <span>Published</span>
                </label>
              </div>
            </div>

            <div className="admin-field">
              <label>Summary</label>
              <textarea
                className="admin-textarea"
                value={selected.summary}
                onChange={(e) => updateItem(selected.id, { summary: e.target.value })}
              />
            </div>

            <ImageUploader
              label="Hero Image"
              value={selected.heroImage || ''}
              onChange={(url) => updateItem(selected.id, { heroImage: url })}
              onNotify={onNotify}
            />

            <div style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: '16px' }}>
              <div className="admin-card-header">
                <strong>Article Sections</strong>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    updateItem(selected.id, {
                      sections: [
                        ...(selected.sections || []),
                        {
                          id: `sec-${Date.now()}`,
                          navLabel: 'New Section',
                          title: 'New Section',
                          body: '',
                          blocks: [],
                        },
                      ],
                    })
                  }
                >
                  + Add Section
                </button>
              </div>

              {(selected.sections || []).map((sec, sIdx) => (
                <div
                  key={sec.id}
                  style={{ border: '1px solid rgba(255,255,255,0.14)', padding: '14px', marginBottom: '12px' }}
                >
                  <div className="admin-grid-2">
                    <div className="admin-field">
                      <label>Sidebar Label</label>
                      <input
                        className="admin-input"
                        value={sec.navLabel}
                        onChange={(e) => {
                          const next = selected.sections.map((s, i) =>
                            i === sIdx ? { ...s, navLabel: e.target.value } : s
                          );
                          updateItem(selected.id, { sections: next });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Heading</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          className="admin-input"
                          value={sec.title}
                          onChange={(e) => {
                            const next = selected.sections.map((s, i) =>
                              i === sIdx ? { ...s, title: e.target.value } : s
                            );
                            updateItem(selected.id, { sections: next });
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            updateItem(selected.id, {
                              sections: selected.sections.filter((_, i) => i !== sIdx),
                            })
                          }
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Body</label>
                    <textarea
                      className="admin-textarea"
                      value={sec.body || ''}
                      onChange={(e) => {
                        const next = selected.sections.map((s, i) =>
                          i === sIdx ? { ...s, body: e.target.value } : s
                        );
                        updateItem(selected.id, { sections: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
