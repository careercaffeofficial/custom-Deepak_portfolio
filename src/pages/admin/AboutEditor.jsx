import React from 'react';
import ImageUploader from '../../components/ImageUploader';
import RadarChart from '../../components/RadarChart';

export default function AboutEditor({ about, setAbout, onNotify }) {
  const update = (patch) => setAbout({ ...about, ...patch });

  const competencies = about.competencies || [];
  const experience = about.experience || [];
  const education = about.education || [];
  const sketches = about.sketches || [];

  return (
    <div>
      <div className="admin-card">
        <h3 className="heading-3" style={{ marginBottom: '18px' }}>
          Biography &amp; Photo
        </h3>
        <div className="admin-field">
          <label>About Page Heading</label>
          <input
            className="admin-input"
            value={about.pageTitle || ''}
            onChange={(e) => update({ pageTitle: e.target.value })}
          />
        </div>
        <ImageUploader
          label="About Page Portrait Photo"
          value={about.portraitUrl || ''}
          onChange={(url) => update({ portraitUrl: url })}
          onNotify={onNotify}
        />
        <div className="admin-field">
          <label>Lead Bio Statement</label>
          <textarea
            className="admin-textarea"
            value={about.bioLead || ''}
            onChange={(e) => update({ bioLead: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Extended Biography</label>
          <textarea
            className="admin-textarea"
            value={about.bioBody || ''}
            onChange={(e) => update({ bioBody: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Core Capabilities (one per line)</label>
          <textarea
            className="admin-textarea"
            value={(about.capabilities || []).join('\n')}
            onChange={(e) =>
              update({
                capabilities: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      </div>

      {/* Interactive Radar Chart Editor */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="heading-3">Design Profile Radar Chart</h3>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() =>
              update({
                competencies: [
                  ...competencies,
                  { name: 'New Skill', score: 85, description: '', achievements: [] },
                ],
              })
            }
          >
            + Add Axis
          </button>
        </div>
        <div className="admin-field">
          <label>Radar Subtitle</label>
          <input
            className="admin-input"
            value={about.radarSubtitle || ''}
            onChange={(e) => update({ radarSubtitle: e.target.value })}
          />
        </div>

        <div className="admin-grid-2" style={{ alignItems: 'start', marginTop: '16px' }}>
          <div>
            {competencies.map((comp, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid rgba(255,255,255,0.14)',
                  padding: '12px',
                  marginBottom: '12px',
                  background: '#0b0814',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                  <input
                    className="admin-input"
                    value={comp.name}
                    onChange={(e) => {
                      const next = competencies.map((c, i) =>
                        i === idx ? { ...c, name: e.target.value } : c
                      );
                      update({ competencies: next });
                    }}
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="admin-input"
                    style={{ width: '84px' }}
                    value={comp.score}
                    onChange={(e) => {
                      const next = competencies.map((c, i) =>
                        i === idx ? { ...c, score: Number(e.target.value) } : c
                      );
                      update({ competencies: next });
                    }}
                  />
                  {competencies.length > 3 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => update({ competencies: competencies.filter((_, i) => i !== idx) })}
                    >
                      ✕
                    </button>
                  )}
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={comp.score}
                  style={{ width: '100%', marginBottom: '8px' }}
                  onChange={(e) => {
                    const next = competencies.map((c, i) =>
                      i === idx ? { ...c, score: Number(e.target.value) } : c
                    );
                    update({ competencies: next });
                  }}
                />
                <input
                  className="admin-input"
                  placeholder="Tooltip description"
                  value={comp.description || ''}
                  onChange={(e) => {
                    const next = competencies.map((c, i) =>
                      i === idx ? { ...c, description: e.target.value } : c
                    );
                    update({ competencies: next });
                  }}
                />
              </div>
            ))}
          </div>

          <div className="admin-card" style={{ marginBottom: 0 }}>
            <div className="small" style={{ marginBottom: '12px', textAlign: 'center' }}>
              Live Radar Preview
            </div>
            <RadarChart competencies={competencies} />
          </div>
        </div>
      </div>

      {/* Experience */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="heading-3">Experience</h3>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              update({
                experience: [
                  { id: `exp-${Date.now()}`, role: 'Role · Company', period: '2026 – Present', description: '' },
                  ...experience,
                ],
              })
            }
          >
            + Add Role
          </button>
        </div>
        {experience.map((exp, idx) => (
          <div
            key={exp.id}
            style={{ border: '1px solid rgba(255,255,255,0.14)', padding: '14px', marginBottom: '12px' }}
          >
            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Role &amp; Company</label>
                <input
                  className="admin-input"
                  value={exp.role}
                  onChange={(e) =>
                    update({
                      experience: experience.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)),
                    })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Period</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    className="admin-input"
                    value={exp.period}
                    onChange={(e) =>
                      update({
                        experience: experience.map((x, i) => (i === idx ? { ...x, period: e.target.value } : x)),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => update({ experience: experience.filter((_, i) => i !== idx) })}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Description</label>
              <textarea
                className="admin-textarea"
                value={exp.description}
                onChange={(e) =>
                  update({
                    experience: experience.map((x, i) =>
                      i === idx ? { ...x, description: e.target.value } : x
                    ),
                  })
                }
              />
            </div>
          </div>
        ))}
      </div>

      {/* Education */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="heading-3">Education</h3>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              update({
                education: [
                  ...education,
                  { id: `edu-${Date.now()}`, degree: 'Degree · University', period: '2021 – 2025', description: '' },
                ],
              })
            }
          >
            + Add Education
          </button>
        </div>
        {education.map((edu, idx) => (
          <div
            key={edu.id}
            style={{ border: '1px solid rgba(255,255,255,0.14)', padding: '14px', marginBottom: '12px' }}
          >
            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Degree</label>
                <input
                  className="admin-input"
                  value={edu.degree}
                  onChange={(e) =>
                    update({
                      education: education.map((x, i) => (i === idx ? { ...x, degree: e.target.value } : x)),
                    })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Period</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    className="admin-input"
                    value={edu.period}
                    onChange={(e) =>
                      update({
                        education: education.map((x, i) => (i === idx ? { ...x, period: e.target.value } : x)),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => update({ education: education.filter((_, i) => i !== idx) })}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Description</label>
              <textarea
                className="admin-textarea"
                value={edu.description}
                onChange={(e) =>
                  update({
                    education: education.map((x, i) =>
                      i === idx ? { ...x, description: e.target.value } : x
                    ),
                  })
                }
              />
            </div>
          </div>
        ))}
      </div>

      {/* Sketchbook Uploader */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="heading-3">Sketchbook / Beyond The Screen</h3>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              update({
                sketches: [
                  ...sketches,
                  {
                    id: `sk-${Date.now()}`,
                    title: 'New Artwork',
                    caption: 'Sketch · 2026',
                    imageUrl: '',
                    featured: false,
                  },
                ],
              })
            }
          >
            + Add Sketch
          </button>
        </div>

        <div className="admin-grid-2" style={{ marginBottom: '16px' }}>
          <div className="admin-field">
            <label>Section Heading</label>
            <input
              className="admin-input"
              value={about.sketchbookTitle || ''}
              onChange={(e) => update({ sketchbookTitle: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Lead Line</label>
            <input
              className="admin-input"
              value={about.sketchbookLead || ''}
              onChange={(e) => update({ sketchbookLead: e.target.value })}
            />
          </div>
        </div>

        {sketches.map((sk, idx) => (
          <div
            key={sk.id}
            style={{ border: '1px solid rgba(255,255,255,0.14)', padding: '14px', marginBottom: '12px' }}
          >
            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Title</label>
                <input
                  className="admin-input"
                  value={sk.title}
                  onChange={(e) =>
                    update({
                      sketches: sketches.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)),
                    })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Caption</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    className="admin-input"
                    value={sk.caption}
                    onChange={(e) =>
                      update({
                        sketches: sketches.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => update({ sketches: sketches.filter((_, i) => i !== idx) })}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '10px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(sk.featured)}
                onChange={(e) =>
                  update({
                    sketches: sketches.map((x, i) => (i === idx ? { ...x, featured: e.target.checked } : x)),
                  })
                }
              />
              <span className="small text-primary">Full-width Featured Tile</span>
            </label>
            <ImageUploader
              label="Sketch Image"
              value={sk.imageUrl}
              onChange={(url) =>
                update({
                  sketches: sketches.map((x, i) => (i === idx ? { ...x, imageUrl: url } : x)),
                })
              }
              onNotify={onNotify}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
