import React, { useState } from 'react';
import ImageUploader from '../../components/ImageUploader';

function slugify(str) {
  return (str || 'untitled-project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function emptyWork() {
  const id = `work-${Date.now()}`;
  return {
    id,
    slug: `new-project-${Date.now().toString().slice(-4)}`,
    title: 'New Case Study',
    eyebrow: 'UX Case Study · 2026',
    readTime: '6 min read',
    category: 'uiux',
    tags: ['Product Design', 'UX Research'],
    summary: 'Describe the problem, your approach, and the measurable outcome.',
    coverImage: '/placeholders/case-purple.svg',
    heroImage: '/placeholders/case-purple.svg',
    theme: 'bench-sales',
    date: new Date().toISOString().slice(0, 10),
    featured: false,
    underNda: false,
    liveUrl: '',
    published: true,
    infoBar: [
      { label: 'Role', value: 'Product Designer', subtext: 'Research & UI' },
      { label: 'Timeline', value: '4 Weeks', subtext: 'End-to-End' },
      { label: 'Tools', value: 'Figma', subtext: 'Design System' },
    ],
    sections: [
      {
        id: 'overview',
        navLabel: 'Overview',
        title: 'Project Overview',
        body: 'Outline the context, constraints, and key decisions behind this work.',
        blocks: [],
      },
    ],
  };
}

export default function WorksEditor({ works, setWorks, themePresets = {}, onNotify }) {
  const [selectedId, setSelectedId] = useState(works[0]?.id || '');

  const selected = works.find((w) => w.id === selectedId) || works[0] || null;

  const updateWork = (id, patch) => {
    setWorks(works.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  };

  const addWork = () => {
    const item = emptyWork();
    setWorks([item, ...works]);
    setSelectedId(item.id);
    onNotify('Added new case study (click Save All to publish)');
  };

  const removeWork = (id) => {
    const remaining = works.filter((w) => w.id !== id);
    setWorks(remaining);
    setSelectedId(remaining[0]?.id || '');
  };

  const moveWork = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= works.length) return;
    const copy = [...works];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setWorks(copy);
  };

  const addSection = (work) => {
    const num = (work.sections?.length || 0) + 1;
    const next = [
      ...(work.sections || []),
      {
        id: `section-${Date.now()}`,
        navLabel: `Section ${num}`,
        title: `Section ${num}`,
        body: '',
        blocks: [],
      },
    ];
    updateWork(work.id, { sections: next });
  };

  const updateSection = (work, secIdx, patch) => {
    const next = (work.sections || []).map((s, i) => (i === secIdx ? { ...s, ...patch } : s));
    updateWork(work.id, { sections: next });
  };

  const removeSection = (work, secIdx) => {
    const next = (work.sections || []).filter((_, i) => i !== secIdx);
    updateWork(work.id, { sections: next });
  };

  const addBlock = (work, secIdx, type) => {
    const sec = work.sections[secIdx];
    const defaults = {
      image: { type: 'image', imageUrl: '', caption: '' },
      callout: { type: 'callout', title: 'Key Insight', text: '' },
      list: { type: 'list', items: ['First takeaway'] },
      metrics: { type: 'metrics', items: [{ value: '2x', label: 'Faster workflow' }] },
    };
    const nextBlocks = [...(sec.blocks || []), defaults[type]];
    updateSection(work, secIdx, { blocks: nextBlocks });
  };

  const updateBlock = (work, secIdx, bIdx, patch) => {
    const sec = work.sections[secIdx];
    const nextBlocks = (sec.blocks || []).map((b, i) => (i === bIdx ? { ...b, ...patch } : b));
    updateSection(work, secIdx, { blocks: nextBlocks });
  };

  const removeBlock = (work, secIdx, bIdx) => {
    const sec = work.sections[secIdx];
    const nextBlocks = (sec.blocks || []).filter((_, i) => i !== bIdx);
    updateSection(work, secIdx, { blocks: nextBlocks });
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px', alignItems: 'start' }}>
      {/* Project List */}
      <div className="admin-card" style={{ padding: '16px' }}>
        <div className="admin-card-header" style={{ marginBottom: '12px' }}>
          <strong style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Case Studies ({works.length})
          </strong>
          <button type="button" className="btn btn-primary btn-sm" onClick={addWork}>
            + New
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {works.map((w, idx) => (
            <div
              key={w.id}
              onClick={() => setSelectedId(w.id)}
              style={{
                padding: '10px 12px',
                border: '1px solid',
                borderColor: selected?.id === w.id ? '#ffffff' : 'rgba(255,255,255,0.14)',
                background: selected?.id === w.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <strong style={{ fontSize: '13px' }}>{w.title}</strong>
                <div style={{ display: 'flex', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => moveWork(idx, -1)}>
                    ↑
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => moveWork(idx, 1)}>
                    ↓
                  </button>
                </div>
              </div>
              <div className="small" style={{ marginTop: '4px' }}>
                {w.published === false ? 'Draft' : 'Published'} · {w.category}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Work Form */}
      {selected ? (
        <div>
          <div className="admin-card">
            <div className="admin-card-header">
              <h3 className="heading-3">Edit Case Study</h3>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => removeWork(selected.id)}>
                Delete Project
              </button>
            </div>

            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Project Title</label>
                <input
                  className="admin-input"
                  value={selected.title}
                  onChange={(e) => updateWork(selected.id, { title: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>URL Slug (/work/{selected.slug})</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    className="admin-input"
                    value={selected.slug}
                    onChange={(e) => updateWork(selected.id, { slug: slugify(e.target.value) })}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => updateWork(selected.id, { slug: slugify(selected.title) })}
                  >
                    Auto
                  </button>
                </div>
              </div>
            </div>

            <div className="admin-grid-3">
              <div className="admin-field">
                <label>Eyebrow Label</label>
                <input
                  className="admin-input"
                  value={selected.eyebrow}
                  onChange={(e) => updateWork(selected.id, { eyebrow: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Read Time</label>
                <input
                  className="admin-input"
                  value={selected.readTime}
                  onChange={(e) => updateWork(selected.id, { readTime: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Publish Date</label>
                <input
                  type="date"
                  className="admin-input"
                  value={selected.date || ''}
                  onChange={(e) => updateWork(selected.id, { date: e.target.value })}
                />
              </div>
            </div>

            <div className="admin-grid-3">
              <div className="admin-field">
                <label>Category Filter</label>
                <select
                  className="admin-select"
                  value={selected.category}
                  onChange={(e) => updateWork(selected.id, { category: e.target.value })}
                >
                  <option value="uiux">UI/UX Design</option>
                  <option value="development">Development</option>
                  <option value="development uiux">Development + UI/UX</option>
                  <option value="uiux graphic">UI/UX + Graphic</option>
                </select>
              </div>
              <div className="admin-field">
                <label>Page Color Theme</label>
                <select
                  className="admin-select"
                  value={selected.theme || 'bench-sales'}
                  onChange={(e) => updateWork(selected.id, { theme: e.target.value })}
                >
                  {Object.entries(themePresets).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label} ({val.bgPrimary})
                    </option>
                  ))}
                </select>
              </div>
              <div className="admin-field">
                <label>Live App URL (Optional)</label>
                <input
                  className="admin-input"
                  placeholder="https://..."
                  value={selected.liveUrl || ''}
                  onChange={(e) => updateWork(selected.id, { liveUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="admin-field">
              <label>Tags (comma separated)</label>
              <input
                className="admin-input"
                value={(selected.tags || []).join(', ')}
                onChange={(e) =>
                  updateWork(selected.id, {
                    tags: e.target.value
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div className="admin-field">
              <label>Summary</label>
              <textarea
                className="admin-textarea"
                value={selected.summary}
                onChange={(e) => updateWork(selected.id, { summary: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '18px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(selected.featured)}
                  onChange={(e) => updateWork(selected.id, { featured: e.target.checked })}
                />
                <span className="small text-primary">Featured (Recommended badge)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(selected.underNda)}
                  onChange={(e) => updateWork(selected.id, { underNda: e.target.checked })}
                />
                <span className="small text-primary">Under NDA (Blur card + NDA Banner)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selected.published !== false}
                  onChange={(e) => updateWork(selected.id, { published: e.target.checked })}
                />
                <span className="small text-primary">Published</span>
              </label>
            </div>

            <div className="admin-grid-2">
              <ImageUploader
                label="Card Cover Image"
                value={selected.coverImage || ''}
                onChange={(url) => updateWork(selected.id, { coverImage: url })}
                onNotify={onNotify}
              />
              <ImageUploader
                label="Case Study Hero Mockup"
                value={selected.heroImage || ''}
                onChange={(url) => updateWork(selected.id, { heroImage: url })}
                onNotify={onNotify}
              />
            </div>
          </div>

          {/* Info Bar */}
          <div className="admin-card">
            <div className="admin-card-header">
              <strong>3-Column Info Bar</strong>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  updateWork(selected.id, {
                    infoBar: [...(selected.infoBar || []), { label: 'Scope', value: 'Value', subtext: '' }],
                  })
                }
              >
                + Add Column
              </button>
            </div>
            {(selected.infoBar || []).map((info, iIdx) => (
              <div key={iIdx} className="admin-grid-3" style={{ alignItems: 'end' }}>
                <div className="admin-field">
                  <label>Label</label>
                  <input
                    className="admin-input"
                    value={info.label}
                    onChange={(e) => {
                      const next = selected.infoBar.map((item, idx) =>
                        idx === iIdx ? { ...item, label: e.target.value } : item
                      );
                      updateWork(selected.id, { infoBar: next });
                    }}
                  />
                </div>
                <div className="admin-field">
                  <label>Value</label>
                  <input
                    className="admin-input"
                    value={info.value}
                    onChange={(e) => {
                      const next = selected.infoBar.map((item, idx) =>
                        idx === iIdx ? { ...item, value: e.target.value } : item
                      );
                      updateWork(selected.id, { infoBar: next });
                    }}
                  />
                </div>
                <div className="admin-field">
                  <label>Subtext</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      className="admin-input"
                      value={info.subtext || ''}
                      onChange={(e) => {
                        const next = selected.infoBar.map((item, idx) =>
                          idx === iIdx ? { ...item, subtext: e.target.value } : item
                        );
                        updateWork(selected.id, { infoBar: next });
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() =>
                        updateWork(selected.id, {
                          infoBar: selected.infoBar.filter((_, idx) => idx !== iIdx),
                        })
                      }
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Case Study Sections Builder */}
          <div className="admin-card">
            <div className="admin-card-header">
              <strong>Case Study Sections (Sticky Sidebar + Content)</strong>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => addSection(selected)}>
                + Add Section
              </button>
            </div>

            {(selected.sections || []).map((sec, sIdx) => (
              <div
                key={sec.id}
                style={{
                  border: '1px solid rgba(255,255,255,0.16)',
                  padding: '18px',
                  marginBottom: '16px',
                  background: '#0b0814',
                }}
              >
                <div className="admin-card-header">
                  <strong>Section #{sIdx + 1}</strong>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeSection(selected, sIdx)}
                  >
                    Remove Section
                  </button>
                </div>

                <div className="admin-grid-2">
                  <div className="admin-field">
                    <label>Sidebar Nav Label</label>
                    <input
                      className="admin-input"
                      value={sec.navLabel}
                      onChange={(e) => updateSection(selected, sIdx, { navLabel: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Section Heading</label>
                    <input
                      className="admin-input"
                      value={sec.title}
                      onChange={(e) => updateSection(selected, sIdx, { title: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Body Narrative</label>
                  <textarea
                    className="admin-textarea"
                    value={sec.body || ''}
                    onChange={(e) => updateSection(selected, sIdx, { body: e.target.value })}
                  />
                </div>

                {/* Content Blocks */}
                {(sec.blocks || []).map((blk, bIdx) => (
                  <div
                    key={bIdx}
                    style={{
                      border: '1px solid rgba(255,255,255,0.14)',
                      padding: '14px',
                      marginBottom: '12px',
                      background: '#06040b',
                    }}
                  >
                    <div className="admin-card-header" style={{ marginBottom: '10px' }}>
                      <span className="admin-pill">{blk.type} block</span>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeBlock(selected, sIdx, bIdx)}
                      >
                        Remove
                      </button>
                    </div>

                    {blk.type === 'image' && (
                      <>
                        <ImageUploader
                          label="Section Image / Mockup"
                          value={blk.imageUrl || ''}
                          onChange={(url) => updateBlock(selected, sIdx, bIdx, { imageUrl: url })}
                          onNotify={onNotify}
                        />
                        <div className="admin-field">
                          <label>Caption</label>
                          <input
                            className="admin-input"
                            value={blk.caption || ''}
                            onChange={(e) => updateBlock(selected, sIdx, bIdx, { caption: e.target.value })}
                          />
                        </div>
                      </>
                    )}

                    {blk.type === 'callout' && (
                      <div className="admin-grid-2">
                        <div className="admin-field">
                          <label>Callout Title</label>
                          <input
                            className="admin-input"
                            value={blk.title || ''}
                            onChange={(e) => updateBlock(selected, sIdx, bIdx, { title: e.target.value })}
                          />
                        </div>
                        <div className="admin-field">
                          <label>Callout Text</label>
                          <input
                            className="admin-input"
                            value={blk.text || ''}
                            onChange={(e) => updateBlock(selected, sIdx, bIdx, { text: e.target.value })}
                          />
                        </div>
                      </div>
                    )}

                    {blk.type === 'list' && (
                      <div className="admin-field">
                        <label>Bullet Items (one per line)</label>
                        <textarea
                          className="admin-textarea"
                          value={(blk.items || []).join('\n')}
                          onChange={(e) =>
                            updateBlock(selected, sIdx, bIdx, {
                              items: e.target.value.split('\n'),
                            })
                          }
                        />
                      </div>
                    )}

                    {blk.type === 'metrics' && (
                      <div>
                        {(blk.items || []).map((m, mIdx) => (
                          <div key={mIdx} className="admin-grid-2">
                            <div className="admin-field">
                              <label>Metric Value</label>
                              <input
                                className="admin-input"
                                value={m.value}
                                onChange={(e) => {
                                  const next = blk.items.map((x, i) =>
                                    i === mIdx ? { ...x, value: e.target.value } : x
                                  );
                                  updateBlock(selected, sIdx, bIdx, { items: next });
                                }}
                              />
                            </div>
                            <div className="admin-field">
                              <label>Metric Label</label>
                              <input
                                className="admin-input"
                                value={m.label}
                                onChange={(e) => {
                                  const next = blk.items.map((x, i) =>
                                    i === mIdx ? { ...x, label: e.target.value } : x
                                  );
                                  updateBlock(selected, sIdx, bIdx, { items: next });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            updateBlock(selected, sIdx, bIdx, {
                              items: [...(blk.items || []), { value: '95%', label: 'Task success' }],
                            })
                          }
                        >
                          + Add Metric
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => addBlock(selected, sIdx, 'image')}>
                    + Image Block
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => addBlock(selected, sIdx, 'callout')}>
                    + Callout
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => addBlock(selected, sIdx, 'list')}>
                    + Bullet List
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => addBlock(selected, sIdx, 'metrics')}>
                    + Metrics Grid
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="admin-card">
          <p className="body-base">No case studies yet. Click "+ New" to create your first project.</p>
        </div>
      )}
    </div>
  );
}
