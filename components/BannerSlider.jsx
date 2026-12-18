'use client';
import { useEffect, useRef, useState } from 'react';

export default function BannerSlider({ slides = [], enquiryId = 'enquiry', layout = 'split' }) {
  const list = slides.filter((s) => s && (s.image || s.title));
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef(null);

  const go = (k) => {
    if (!list.length) return;
    const next = ((k % list.length) + list.length) % list.length;
    setIdx(next);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: next * el.clientWidth });
    }
  };

  useEffect(() => {
    if (list.length <= 1 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setIdx((n) => {
        const next = (n + 1) % list.length;
        const el = trackRef.current;
        if (el) el.scrollTo({ left: next * el.clientWidth });
        return next;
      });
    }, 6000);
    return () => clearInterval(id);
  }, [list.length, paused]);

  if (!list.length) return null;
  const isDark = layout === 'dark';

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const k = Math.round(el.scrollLeft / el.clientWidth);
    if (k !== idx && k >= 0 && k < list.length) {
      setIdx(k);
    }
  };

  return (
    <div
      className={`cbx${isDark ? ' jbx' : ''}`}
      role="region"
      aria-roledescription={list.length > 1 ? 'carousel' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (list.length <= 1) return;
        if (e.key === 'ArrowLeft') go(idx - 1);
        if (e.key === 'ArrowRight') go(idx + 1);
      }}
    >
      <div className="cbt" ref={trackRef} onScroll={onScroll}>
        {list.map((cur, i) => {
          const href = cur.buttonLink || `#${enquiryId}`;
          const external = href.startsWith('http');
          const desktopImg = cur.image || cur.mobileImage || '';
          const mobileImg = cur.mobileImage || cur.image || '';
          return (
            <div
              className="cs"
              key={i}
              role={list.length > 1 ? 'group' : undefined}
              aria-roledescription={list.length > 1 ? 'slide' : undefined}
              aria-label={list.length > 1 ? `${i + 1} of ${list.length}` : undefined}
            >
              <div
                className="ci"
                style={{
                  '--d': desktopImg ? `url(${desktopImg})` : 'none',
                  '--m': mobileImg ? `url(${mobileImg})` : 'none',
                }}
              />
              <div className="ct">
                {cur.title ? <h2>{cur.title}</h2> : null}
                {cur.subtitle ? <p>{cur.subtitle}</p> : null}
                {cur.buttonLabel ? (
                  <a
                    className={`btn ${isDark ? 'btn-w' : 'btn-a'}`}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener' : undefined}
                  >
                    {cur.buttonLabel}
                  </a>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {list.length > 1 ? (
        <>
          <div className="cbn" role="tablist" aria-label="Featured slides">
            {list.map((s, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-current={i === idx ? 'true' : 'false'}
                aria-label={`Show slide ${i + 1}${s.title ? `: ${s.title}` : ''}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button
            type="button"
            className="cba p"
            aria-label="Previous slide"
            onClick={() => go(idx - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="cba n"
            aria-label="Next slide"
            onClick={() => go(idx + 1)}
          >
            ›
          </button>
        </>
      ) : null}
    </div>
  );
}
