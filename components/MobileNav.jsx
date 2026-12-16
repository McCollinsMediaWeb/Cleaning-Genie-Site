'use client';
import { useEffect, useRef, useState } from 'react';

export default function MobileNav({ menu = [], amazonLabel, amazonStore, ctaLabel, enquiryId }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const drawer = drawerRef.current;
    const focusables = () =>
      drawer
        ? [...drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        : [];

    const first = focusables()[0];
    if (first) first.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (!list.length) return;
      const head = list[0];
      const tail = list[list.length - 1];
      if (e.shiftKey && document.activeElement === head) {
        e.preventDefault();
        tail.focus();
      } else if (!e.shiftKey && document.activeElement === tail) {
        e.preventDefault();
        head.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      triggerRef.current?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="nav-burger"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {open ? (
        <div
          className="nav-overlay"
          aria-hidden="true"
          onClick={close}
        />
      ) : null}

      <div
        id="mobile-nav-drawer"
        ref={drawerRef}
        className={`nav-drawer${open ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
      >
        <div className="nav-drawer-head">
          <b>Menu</b>
          <button type="button" className="nav-close" aria-label="Close menu" onClick={close}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="nav-drawer-links">
          {menu.map((m) => (
            <a key={m.id} href={`#${m.anchor}`} onClick={close}>
              {m.menuLabel || m.title || m.anchor}
            </a>
          ))}
          {amazonLabel && amazonStore ? (
            <a href={amazonStore} target="_blank" rel="noopener" onClick={close}>
              {amazonLabel}
            </a>
          ) : null}
          {ctaLabel ? (
            <a className="btn btn-a" href={`#${enquiryId}`} onClick={close}>
              {ctaLabel}
            </a>
          ) : null}
        </div>
      </div>
    </>
  );
}
