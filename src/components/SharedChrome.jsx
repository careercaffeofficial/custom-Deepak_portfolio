import React, { useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';

export function ReadingProgress() {
  const [width, setWidth] = React.useState(0);

  useEffect(() => {
    const update = () => {
      const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
      setWidth(scrollTotal > 0 ? (window.scrollY / scrollTotal) * 100 : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return <div className="reading-progress" style={{ width: `${width}%` }} />;
}

export function ScrollTopButton() {
  const [visible, setVisible] = React.useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`scroll-top-btn${visible ? ' visible' : ''}`}
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      ↑
    </button>
  );
}

export function CustomCursor() {
  const ringRef = React.useRef(null);
  const dotRef = React.useRef(null);

  useEffect(() => {
    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let rafId;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.left = `${mouseX}px`;
        dotRef.current.style.top = `${mouseY}px`;
      }
    };

    const onOver = (e) => {
      if (e.target.closest('a, button, .work-card, .command-item, .workflow-step, .graphic-item, .sketch')) {
        ringRef.current?.classList.add('hover');
      }
    };

    const onOut = (e) => {
      if (e.target.closest('a, button, .work-card, .command-item, .workflow-step, .graphic-item, .sketch')) {
        ringRef.current?.classList.remove('hover');
      }
    };

    const animate = () => {
      cursorX += (mouseX - cursorX) * 0.16;
      cursorY += (mouseY - cursorY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.left = `${cursorX}px`;
        ringRef.current.style.top = `${cursorY}px`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
    };
  }, []);

  return (
    <>
      <div className="custom-cursor" ref={ringRef} />
      <div className="custom-cursor-dot" ref={dotRef} />
    </>
  );
}

export function Lightbox() {
  const { lightboxState, setLightboxState, closeLightbox } = usePortfolio();
  const { open, items, index } = lightboxState;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') {
        setLightboxState((prev) => ({
          ...prev,
          index: (prev.index - 1 + prev.items.length) % prev.items.length,
        }));
      }
      if (e.key === 'ArrowRight') {
        setLightboxState((prev) => ({
          ...prev,
          index: (prev.index + 1) % prev.items.length,
        }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeLightbox, setLightboxState]);

  if (!open || !items.length) return null;
  const item = items[index] || items[0];

  return (
    <div
      className="lightbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLightbox();
      }}
    >
      <button type="button" className="lightbox-close" aria-label="Close" onClick={closeLightbox}>
        ✕
      </button>
      {items.length > 1 && (
        <button
          type="button"
          className="lightbox-arrow lightbox-arrow-prev"
          aria-label="Previous"
          onClick={() =>
            setLightboxState((prev) => ({
              ...prev,
              index: (prev.index - 1 + prev.items.length) % prev.items.length,
            }))
          }
        >
          ‹
        </button>
      )}
      <div className="lightbox-img-wrap">
        <img src={item.imageUrl} alt={item.title || ''} />
        <div className="lightbox-caption">
          <span className="lightbox-caption-title">{item.title}</span>
          {item.subtitle && <span className="lightbox-caption-sub">{item.subtitle}</span>}
        </div>
      </div>
      {items.length > 1 && (
        <button
          type="button"
          className="lightbox-arrow lightbox-arrow-next"
          aria-label="Next"
          onClick={() =>
            setLightboxState((prev) => ({
              ...prev,
              index: (prev.index + 1) % prev.items.length,
            }))
          }
        >
          ›
        </button>
      )}
    </div>
  );
}

export function SocialToolbar() {
  const { data } = usePortfolio();
  const socials = data?.profile?.socials || [];
  if (!socials.length) return null;

  return (
    <div className="social-toolbar">
      {socials.slice(0, 4).map((s, idx) => (
        <a key={`${s.label}-${idx}`} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
          <span style={{ fontSize: '11px', fontWeight: 800 }}>
            {s.label.slice(0, 2).toUpperCase()}
          </span>
        </a>
      ))}
    </div>
  );
}
