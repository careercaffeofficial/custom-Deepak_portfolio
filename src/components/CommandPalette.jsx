import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

export default function CommandPalette() {
  const { data, commandOpen, setCommandOpen } = usePortfolio();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const items = useMemo(() => {
    const pages = [
      { group: 'Pages', label: 'Home', shortcut: '⌘H', to: '/' },
      { group: 'Pages', label: 'Work', shortcut: '⌘W', to: '/work' },
      { group: 'Pages', label: 'About', shortcut: '⌘A', to: '/about' },
      { group: 'Pages', label: 'Research', shortcut: '⌘R', to: '/research' },
      { group: 'Pages', label: 'Admin CMS Panel', shortcut: 'CMS', to: '/admin' },
    ];
    const works = (data?.works || []).map((w, i) => ({
      group: 'Case Studies',
      label: w.title,
      shortcut: String(i + 1),
      to: `/work/${w.slug}`,
    }));
    const research = (data?.research || []).map((r, i) => ({
      group: 'Research',
      label: r.title,
      shortcut: `R${i + 1}`,
      to: `/research/${r.slug}`,
    }));
    return [...pages, ...works, ...research];
  }, [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [commandOpen]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!commandOpen) return null;

  const grouped = filtered.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setCommandOpen(false);
    } else if (e.key === 'ArrowDown' && filtered.length) {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp' && filtered.length) {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      navigate(filtered[activeIdx].to);
      setCommandOpen(false);
    }
  };

  let runningIndex = -1;

  return (
    <div
      className="command-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCommandOpen(false);
      }}
    >
      <div className="command-panel" onKeyDown={handleKeyDown}>
        <div className="command-search-wrapper">
          <input
            ref={inputRef}
            type="text"
            className="command-search"
            placeholder="Search pages, case studies, research..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="command-esc" onClick={() => setCommandOpen(false)}>
            ESC
          </div>
        </div>
        <div className="command-results">
          {filtered.length === 0 && (
            <div className="small" style={{ padding: '18px 12px', textAlign: 'center' }}>
              No matching pages or projects.
            </div>
          )}
          {Object.entries(grouped).map(([group, groupItems]) => (
            <div key={group}>
              <div className="command-group-title">{group}</div>
              {groupItems.map((item) => {
                runningIndex += 1;
                const isActive = runningIndex === activeIdx;
                return (
                  <div
                    key={`${item.group}-${item.to}`}
                    className={`command-item${isActive ? ' active' : ''}`}
                    onClick={() => {
                      navigate(item.to);
                      setCommandOpen(false);
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="command-shortcut">{item.shortcut}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
