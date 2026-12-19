import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  changeAdminPassword,
  deleteMediaFile,
  fetchAuthStatus,
  fetchPortfolio,
  fetchStorageStatus,
  importPortfolioJson,
  listMediaFiles,
  loginAdmin,
  logoutAdmin,
  resetPortfolioToDemo,
  savePortfolio,
} from '../../api/client';
import { usePortfolio } from '../../context/PortfolioContext';
import ImageUploader from '../../components/ImageUploader';
import WorksEditor from './WorksEditor';
import AboutEditor from './AboutEditor';
import { GraphicsEditor, ResearchEditor } from './ResearchAndGraphicsEditor';

const TABS = [
  { id: 'profile', label: 'Profile & Home' },
  { id: 'works', label: 'Works & Case Studies' },
  { id: 'about', label: 'About & Radar' },
  { id: 'graphics', label: 'Graphic Design' },
  { id: 'research', label: 'Research' },
  { id: 'media', label: 'Media & Settings' },
];

export default function AdminPage() {
  const { setData: setGlobalData, applyTheme } = usePortfolio();
  const [auth, setAuth] = useState({ checked: false, authenticated: false, isDefaultPassword: false });
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('profile');
  const [draft, setDraft] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [mediaFiles, setMediaFiles] = useState([]);
  const [storageStatus, setStorageStatus] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    applyTheme('home');
  }, [applyTheme]);

  const notify = useCallback((message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadAdminPortfolio = useCallback(async () => {
    const full = await fetchPortfolio(true);
    setDraft(full);
    setDirty(false);
  }, []);

  const refreshMedia = useCallback(async () => {
    try {
      const [files, storage] = await Promise.all([listMediaFiles(), fetchStorageStatus()]);
      setMediaFiles(files);
      setStorageStatus(storage);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    (async () => {
      const status = await fetchAuthStatus();
      setAuth({ checked: true, ...status });
      if (status.authenticated) {
        await loadAdminPortfolio();
        await refreshMedia();
      }
    })();
  }, [loadAdminPortfolio, refreshMedia]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await loginAdmin(passwordInput);
      setAuth({ checked: true, authenticated: true, isDefaultPassword: res.isDefaultPassword });
      setPasswordInput('');
      await loadAdminPortfolio();
      await refreshMedia();
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const { themePresets: _tp, ...clean } = draft;
      const saved = await savePortfolio(clean);
      setDraft(saved);
      setGlobalData({
        ...saved,
        works: (saved.works || []).filter((w) => w.published !== false),
        research: (saved.research || []).filter((r) => r.published !== false),
      });
      setDirty(false);
      await refreshMedia();
      notify('All changes saved and live on portfolio');
    } catch (err) {
      notify(err.message || 'Save failed', true);
    } finally {
      setSaving(false);
    }
  };

  const updateDraft = (section, value) => {
    setDraft((prev) => ({ ...prev, [section]: value }));
    setDirty(true);
  };

  if (!auth.checked) {
    return (
      <div className="container" style={{ paddingTop: '140px' }}>
        <p className="body-base">Checking admin session…</p>
      </div>
    );
  }

  if (!auth.authenticated) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: '#090612',
        }}
      >
        <form
          onSubmit={handleLogin}
          className="admin-card"
          style={{ width: '100%', maxWidth: '420px', marginBottom: 0 }}
        >
          <span className="caption accent-text">Portfolio CMS · Admin Access</span>
          <h1 className="heading-2" style={{ margin: '10px 0 8px' }}>
            Sign In
          </h1>
          <p className="small" style={{ marginBottom: '20px' }}>
            Upload your portrait photo, update About &amp; Radar skills, and publish case studies.
            {auth.isDefaultPassword && (
              <>
                <br />
                <strong style={{ color: '#facc15' }}>Default demo password:</strong> <code>admin123</code>
              </>
            )}
          </p>

          <div className="admin-field">
            <label htmlFor="adminPassword">Admin Password</label>
            <input
              id="adminPassword"
              type="password"
              className="admin-input"
              placeholder="Enter password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              autoFocus
            />
          </div>

          {loginError && (
            <p className="small" style={{ color: '#f87171', marginBottom: '12px' }}>
              {loginError}
            </p>
          )}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              Enter Admin Panel
            </button>
            <Link to="/" className="btn btn-outline">
              ← Public Site
            </Link>
          </div>
        </form>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="container" style={{ paddingTop: '140px' }}>
        <p className="body-base">Loading CMS workspace…</p>
      </div>
    );
  }

  const profile = draft.profile || {};
  const home = draft.home || {};

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div>
            <div className="logo-text" style={{ fontSize: '15px' }}>
              {profile.brandName || 'PORTFOLIO'} CMS
            </div>
            <div className="small">
              {storageStatus?.mode === 'mongodb' ? 'MongoDB · Connected' : 'Local JSON Mode'}
            </div>
          </div>
          <span className={`admin-pill${dirty ? '' : ' success'}`}>
            {dirty ? 'Unsaved' : 'Synced'}
          </span>
        </div>

        <nav className="admin-nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-nav-btn${tab === t.id ? ' active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Link to="/" className="btn btn-outline btn-sm">
            View Public Site ↗
          </Link>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={async () => {
              await logoutAdmin();
              setAuth({ checked: true, authenticated: false, isDefaultPassword: auth.isDefaultPassword });
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <span className="caption accent-text">Portfolio Content Manager</span>
            <h1 className="heading-2">{TABS.find((t) => t.id === tab)?.label}</h1>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? 'Saving…' : dirty ? 'Save All Changes ●' : 'Save All Changes'}
            </button>
          </div>
        </div>

        {/* TAB 1: PROFILE & HOME */}
        {tab === 'profile' && (
          <div>
            <div className="admin-card">
              <h3 className="heading-3" style={{ marginBottom: '18px' }}>
                Identity, Photo &amp; Hero
              </h3>

              <ImageUploader
                label="Hero Portrait Photo"
                value={profile.portraitUrl || ''}
                onChange={(url) => updateDraft('profile', { ...profile, portraitUrl: url })}
                onNotify={notify}
              />

              <ImageUploader
                label="Resume PDF (Upload PDF or paste Drive/External URL)"
                value={profile.resumeUrl || ''}
                accept=".pdf,application/pdf"
                isPdf
                onChange={(url) => updateDraft('profile', { ...profile, resumeUrl: url })}
                onNotify={notify}
              />

              <div className="admin-grid-3">
                <div className="admin-field">
                  <label>Navbar Brand Mark</label>
                  <input
                    className="admin-input"
                    value={profile.brandName || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, brandName: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Full Name</label>
                  <input
                    className="admin-input"
                    value={profile.fullName || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, fullName: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Browser Tab Title</label>
                  <input
                    className="admin-input"
                    value={profile.siteTitle || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, siteTitle: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-field">
                  <label>Headline Line 1</label>
                  <input
                    className="admin-input"
                    value={profile.headlineLine1 || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, headlineLine1: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Headline Emphasis 1</label>
                  <input
                    className="admin-input"
                    value={profile.headlineEm1 || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, headlineEm1: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Headline Line 2</label>
                  <input
                    className="admin-input"
                    value={profile.headlineLine2 || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, headlineLine2: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Headline Emphasis 2</label>
                  <input
                    className="admin-input"
                    value={profile.headlineEm2 || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, headlineEm2: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-field">
                <label>Hero Subheadline</label>
                <textarea
                  className="admin-textarea"
                  value={profile.subheadline || ''}
                  onChange={(e) => updateDraft('profile', { ...profile, subheadline: e.target.value })}
                />
              </div>

              <div className="admin-grid-2">
                <div className="admin-field">
                  <label>Primary CTA Button Label</label>
                  <input
                    className="admin-input"
                    value={profile.heroCtaPrimary || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, heroCtaPrimary: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Secondary CTA Button Label</label>
                  <input
                    className="admin-input"
                    value={profile.heroCtaSecondary || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, heroCtaSecondary: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-field">
                <label>Skills Marquee (comma separated)</label>
                <input
                  className="admin-input"
                  value={(profile.skills || []).join(', ')}
                  onChange={(e) =>
                    updateDraft('profile', {
                      ...profile,
                      skills: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </div>

            <div className="admin-card">
              <h3 className="heading-3" style={{ marginBottom: '18px' }}>
                Page Headings &amp; Subtitles
              </h3>
              <div className="admin-grid-2">
                <div className="admin-field">
                  <label>Home · Selected Work Heading</label>
                  <input
                    className="admin-input"
                    value={home.selectedWorkHeading || ''}
                    onChange={(e) => updateDraft('home', { ...home, selectedWorkHeading: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Home · Selected Work Eyebrow</label>
                  <input
                    className="admin-input"
                    value={home.selectedWorkEyebrow || ''}
                    onChange={(e) => updateDraft('home', { ...home, selectedWorkEyebrow: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Work Page Title</label>
                  <input
                    className="admin-input"
                    value={home.workPageTitle || ''}
                    onChange={(e) => updateDraft('home', { ...home, workPageTitle: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Work Page Subtitle</label>
                  <input
                    className="admin-input"
                    value={home.workPageSubtitle || ''}
                    onChange={(e) => updateDraft('home', { ...home, workPageSubtitle: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Research Page Title</label>
                  <input
                    className="admin-input"
                    value={home.researchPageTitle || ''}
                    onChange={(e) => updateDraft('home', { ...home, researchPageTitle: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Research Page Subtitle</label>
                  <input
                    className="admin-input"
                    value={home.researchPageSubtitle || ''}
                    onChange={(e) => updateDraft('home', { ...home, researchPageSubtitle: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h3 className="heading-3" style={{ marginBottom: '18px' }}>
                Philosophy &amp; Metrics
              </h3>
              <div className="admin-field">
                <label>Philosophy Lead</label>
                <textarea
                  className="admin-textarea"
                  value={home.philosophyLead || ''}
                  onChange={(e) => updateDraft('home', { ...home, philosophyLead: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Philosophy Body</label>
                <textarea
                  className="admin-textarea"
                  value={home.philosophyBody || ''}
                  onChange={(e) => updateDraft('home', { ...home, philosophyBody: e.target.value })}
                />
              </div>

              <div className="admin-card-header" style={{ marginTop: '12px' }}>
                <strong>Metric Cards</strong>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    updateDraft('home', {
                      ...home,
                      metrics: [...(home.metrics || []), { value: '10', suffix: '+', label: 'Projects shipped' }],
                    })
                  }
                >
                  + Add Metric
                </button>
              </div>
              {(home.metrics || []).map((m, idx) => (
                <div key={idx} className="admin-grid-3">
                  <div className="admin-field">
                    <label>Value</label>
                    <input
                      className="admin-input"
                      value={m.value}
                      onChange={(e) => {
                        const next = home.metrics.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x));
                        updateDraft('home', { ...home, metrics: next });
                      }}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Suffix</label>
                    <input
                      className="admin-input"
                      value={m.suffix || ''}
                      onChange={(e) => {
                        const next = home.metrics.map((x, i) => (i === idx ? { ...x, suffix: e.target.value } : x));
                        updateDraft('home', { ...home, metrics: next });
                      }}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Label</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        className="admin-input"
                        value={m.label}
                        onChange={(e) => {
                          const next = home.metrics.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x));
                          updateDraft('home', { ...home, metrics: next });
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                          updateDraft('home', {
                            ...home,
                            metrics: home.metrics.filter((_, i) => i !== idx),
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

            <div className="admin-card">
              <div className="admin-card-header">
                <h3 className="heading-3">AI as Design Partner Steps</h3>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    updateDraft('home', {
                      ...home,
                      aiWorkflowSteps: [
                        ...(home.aiWorkflowSteps || []),
                        {
                          id: `step-${Date.now()}`,
                          stepNumber: (home.aiWorkflowSteps?.length || 0) + 1,
                          shortTitle: 'New Phase',
                          detailTitle: 'New Phase Details',
                          description: '',
                          timeline: '1 week',
                          collaborators: 'Design + Eng',
                        },
                      ],
                    })
                  }
                >
                  + Add Step
                </button>
              </div>
              {(home.aiWorkflowSteps || []).map((st, idx) => (
                <div
                  key={st.id}
                  style={{ border: '1px solid rgba(255,255,255,0.14)', padding: '14px', marginBottom: '12px' }}
                >
                  <div className="admin-grid-3">
                    <div className="admin-field">
                      <label>Accordion Title</label>
                      <input
                        className="admin-input"
                        value={st.shortTitle}
                        onChange={(e) => {
                          const next = home.aiWorkflowSteps.map((x, i) =>
                            i === idx ? { ...x, shortTitle: e.target.value } : x
                          );
                          updateDraft('home', { ...home, aiWorkflowSteps: next });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Timeline</label>
                      <input
                        className="admin-input"
                        value={st.timeline}
                        onChange={(e) => {
                          const next = home.aiWorkflowSteps.map((x, i) =>
                            i === idx ? { ...x, timeline: e.target.value } : x
                          );
                          updateDraft('home', { ...home, aiWorkflowSteps: next });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Collaborators</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          className="admin-input"
                          value={st.collaborators}
                          onChange={(e) => {
                            const next = home.aiWorkflowSteps.map((x, i) =>
                              i === idx ? { ...x, collaborators: e.target.value } : x
                            );
                            updateDraft('home', { ...home, aiWorkflowSteps: next });
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            updateDraft('home', {
                              ...home,
                              aiWorkflowSteps: home.aiWorkflowSteps.filter((_, i) => i !== idx),
                            })
                          }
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
                      value={st.description}
                      onChange={(e) => {
                        const next = home.aiWorkflowSteps.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        );
                        updateDraft('home', { ...home, aiWorkflowSteps: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="admin-card">
              <h3 className="heading-3" style={{ marginBottom: '18px' }}>
                Contact, Socials &amp; Footer
              </h3>
              <div className="admin-grid-3">
                <div className="admin-field">
                  <label>Contact Email</label>
                  <input
                    className="admin-input"
                    value={profile.email || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, email: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Availability Pill Text</label>
                  <input
                    className="admin-input"
                    value={profile.availabilityText || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, availabilityText: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Location Text</label>
                  <input
                    className="admin-input"
                    value={profile.locationText || ''}
                    onChange={(e) => updateDraft('profile', { ...profile, locationText: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-card-header" style={{ marginTop: '8px' }}>
                <strong>Social Links</strong>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    updateDraft('profile', {
                      ...profile,
                      socials: [...(profile.socials || []), { label: 'X / Twitter', url: 'https://x.com', key: 'x' }],
                    })
                  }
                >
                  + Add Social
                </button>
              </div>
              {(profile.socials || []).map((s, idx) => (
                <div key={idx} className="admin-grid-2">
                  <div className="admin-field">
                    <label>Label</label>
                    <input
                      className="admin-input"
                      value={s.label}
                      onChange={(e) => {
                        const next = profile.socials.map((x, i) =>
                          i === idx ? { ...x, label: e.target.value } : x
                        );
                        updateDraft('profile', { ...profile, socials: next });
                      }}
                    />
                  </div>
                  <div className="admin-field">
                    <label>URL</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        className="admin-input"
                        value={s.url}
                        onChange={(e) => {
                          const next = profile.socials.map((x, i) =>
                            i === idx ? { ...x, url: e.target.value } : x
                          );
                          updateDraft('profile', { ...profile, socials: next });
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                          updateDraft('profile', {
                            ...profile,
                            socials: profile.socials.filter((_, i) => i !== idx),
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
          </div>
        )}

        {/* TAB 2: WORKS & CASE STUDIES */}
        {tab === 'works' && (
          <WorksEditor
            works={draft.works || []}
            setWorks={(nextWorks) => updateDraft('works', nextWorks)}
            themePresets={draft.themePresets}
            onNotify={notify}
          />
        )}

        {/* TAB 3: ABOUT & RADAR */}
        {tab === 'about' && (
          <AboutEditor
            about={draft.about || {}}
            setAbout={(nextAbout) => updateDraft('about', nextAbout)}
            onNotify={notify}
          />
        )}

        {/* TAB 4: GRAPHIC DESIGN */}
        {tab === 'graphics' && (
          <GraphicsEditor
            graphics={draft.graphics || []}
            setGraphics={(nextGfx) => updateDraft('graphics', nextGfx)}
            onNotify={notify}
          />
        )}

        {/* TAB 5: RESEARCH */}
        {tab === 'research' && (
          <ResearchEditor
            research={draft.research || []}
            setResearch={(nextRes) => updateDraft('research', nextRes)}
            researchStats={draft.researchStats || []}
            setResearchStats={(nextStats) => updateDraft('researchStats', nextStats)}
            themePresets={draft.themePresets}
            onNotify={notify}
          />
        )}

        {/* TAB 6: MEDIA LIBRARY & SETTINGS */}
        {tab === 'media' && (
          <div>
            <div className="admin-card">
              <div className="admin-card-header">
                <h3 className="heading-3">MongoDB Database &amp; GridFS</h3>
                <span className="admin-pill success">
                  MongoDB Connected
                </span>
              </div>
              <div className="admin-grid-2" style={{ marginBottom: '12px' }}>
                <div>
                  <div className="small">Database</div>
                  <strong style={{ fontSize: '15px' }}>
                    {storageStatus?.dbName || 'portfolio_cms'}
                  </strong>
                </div>
                <div>
                  <div className="small">Cluster URI</div>
                  <strong style={{ fontSize: '13px', wordBreak: 'break-all' }}>
                    {storageStatus?.uri || ''}
                  </strong>
                </div>
              </div>
              {storageStatus?.collections && (
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <span className="admin-pill">Works: {storageStatus.collections.works}</span>
                  <span className="admin-pill">Graphics: {storageStatus.collections.graphics}</span>
                  <span className="admin-pill">Research: {storageStatus.collections.research}</span>
                  <span className="admin-pill">GridFS Files: {storageStatus.collections.mediaFiles}</span>
                </div>
              )}
            </div>

            <div className="admin-card">
              <div className="admin-card-header">
                <h3 className="heading-3">Uploaded Media Library ({mediaFiles.length})</h3>
                <button type="button" className="btn btn-outline btn-sm" onClick={refreshMedia}>
                  Refresh
                </button>
              </div>
              {mediaFiles.length === 0 ? (
                <p className="small">No files uploaded yet. Use any photo uploader across tabs to upload assets.</p>
              ) : (
                <div className="admin-grid-3">
                  {mediaFiles.map((f) => (
                    <div
                      key={f.filename}
                      style={{ border: '1px solid rgba(255,255,255,0.16)', padding: '10px', background: '#0b0814' }}
                    >
                      {f.filename.endsWith('.pdf') ? (
                        <div style={{ padding: '24px 12px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
                          PDF DOCUMENT
                        </div>
                      ) : (
                        <img
                          src={f.url}
                          alt={f.filename}
                          style={{ width: '100%', height: '140px', objectFit: 'cover', display: 'block' }}
                        />
                      )}
                      <div className="small" style={{ margin: '8px 0', wordBreak: 'break-all' }}>
                        {f.url}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            navigator.clipboard?.writeText(f.url);
                            notify('Copied URL to clipboard');
                          }}
                        >
                          Copy URL
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await deleteMediaFile(f.filename);
                            await refreshMedia();
                            notify('Deleted file');
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-card">
              <h3 className="heading-3" style={{ marginBottom: '16px' }}>
                Admin Password
              </h3>
              <div className="admin-grid-2">
                <div className="admin-field">
                  <label>Current Password</label>
                  <input
                    type="password"
                    className="admin-input"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>New Password (min 6 chars)</label>
                  <input
                    type="password"
                    className="admin-input"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={async () => {
                  try {
                    await changeAdminPassword(pwForm.currentPassword, pwForm.newPassword);
                    setPwForm({ currentPassword: '', newPassword: '' });
                    setAuth((prev) => ({ ...prev, isDefaultPassword: false }));
                    notify('Admin password updated');
                  } catch (err) {
                    notify(err.message, true);
                  }
                }}
              >
                Update Password
              </button>
            </div>

            <div className="admin-card">
              <h3 className="heading-3" style={{ marginBottom: '12px' }}>
                Backup &amp; Template Reset
              </h3>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    a.download = 'portfolio-backup.json';
                    a.click();
                  }}
                >
                  Export Portfolio JSON
                </button>

                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  Import Portfolio JSON
                  <input
                    type="file"
                    accept="application/json"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const parsed = JSON.parse(await file.text());
                        const saved = await importPortfolioJson(parsed);
                        setDraft(saved);
                        setGlobalData(saved);
                        setDirty(false);
                        notify('Imported portfolio backup');
                      } catch (err) {
                        notify(err.message || 'Invalid JSON', true);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={async () => {
                    const reset = await resetPortfolioToDemo();
                    setDraft(reset);
                    setGlobalData(reset);
                    setDirty(false);
                    notify('Reset to starter demo template');
                  }}
                >
                  Reset to Demo Template
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <div className={`admin-toast${toast.isError ? ' error' : ''}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
