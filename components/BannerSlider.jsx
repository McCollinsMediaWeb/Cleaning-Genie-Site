'use client';
import { useEffect, useState } from 'react';

export default function BannerSlider({ slides = [], enquiryId = 'enquiry', layout = 'split' }) {
  const list = slides.filter((s) => s && (s.image || s.title));
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (list.length <= 1 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setIdx((n) => (n + 1) % list.length), 6000);
    return () => clearInterval(id);
  }, [list.length, paused]);

  if (!list.length) return null;
  const cur = list[idx % list.length];
  const go = (d) => setIdx((n) => (n + d + list.length) % list.length);
  const href = cur.buttonLink || `#${enquiryId}`;
  const external = href.startsWith('http');

  return (
    <div
      className={`spotlight${layout === 'dark' ? ' spotlight-dark' : ''}${list.length === 1 ? ' spotlight-single' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      }}
    >
      <div className="sp-copy">
        <div className="sp-text" key={`text-${idx}`}>
          {cur.title ? <h2>{cur.title}</h2> : null}
          {cur.subtitle ? <p>{cur.subtitle}</p> : null}
          {cur.buttonLabel ? (
            <a
              className="btn btn-a"
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener' : undefined}
            >
              {cur.buttonLabel}
            </a>
          ) : null}
        </div>
        {list.length > 1 ? (
          <div className="sp-dots" role="tablist" aria-label="Product spotlights">
            {list.map((s, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={`Slide ${i + 1}${s.title ? `: ${s.title}` : ''}`}
                className={i === idx ? 'on' : ''}
                onClick={() => setIdx(i)}
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="sp-media">
        {cur.image ? (
          <img
            key={`img-${idx}`}
            src={cur.image}
            alt={cur.title || ''}
            width="1179"
            height="880"
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {list.length > 1 ? (
          <div className="sp-arrows">
            <button type="button" aria-label="Previous slide" onClick={() => go(-1)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" aria-label="Next slide" onClick={() => go(1)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
