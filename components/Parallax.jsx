'use client';
import { useEffect } from 'react';

export default function Parallax() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header = document.querySelector('.nav');
    const reveals = [...document.querySelectorAll('[data-reveal]')];
    const counters = [...document.querySelectorAll('[data-count]')];
    const depthEls = [...document.querySelectorAll('[data-depth]')];
    const heroImg = document.querySelector('.hero-full-media img');

    // Sticky header elevation state (transform/shadow transition only)
    let scrollTick = false;
    const updateScroll = () => {
      const y = window.scrollY;
      if (header) header.dataset.scrolled = y > 16 ? 'true' : 'false';

      if (!reduced) {
        for (const el of depthEls) {
          const d = parseFloat(el.dataset.depth || '0');
          el.style.transform = `translate3d(0,${(y * d).toFixed(1)}px,0)`;
        }
        if (heroImg && window.innerWidth >= 1024 && y < 800) {
          const shift = Math.min(28, y * 0.045);
          heroImg.style.transform = `translate3d(0,${shift.toFixed(1)}px,0) scale(1.03)`;
        } else if (heroImg) {
          heroImg.style.transform = '';
        }
      }
      scrollTick = false;
    };

    const onScroll = () => {
      if (!scrollTick) {
        scrollTick = true;
        requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Reduced motion or missing IntersectionObserver: show everything immediately
    if (reduced || typeof IntersectionObserver === 'undefined') {
      for (const el of reveals) el.classList.add('is-in');
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }

    // Staggered scroll-triggered reveals
    const revealObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -28px 0px' }
    );
    for (const el of reveals) revealObs.observe(el);

    // Animated trust stat counters
    const animateCount = (el) => {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 780;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = `${prefix}${val}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const countObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.35 }
    );
    for (const el of counters) countObs.observe(el);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      revealObs.disconnect();
      countObs.disconnect();
    };
  }, []);

  return null;
}
