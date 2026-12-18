'use client';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';

const DEFAULT_SIZES = [
  { value: 'all', label: 'All sizes' },
  { value: 'small', label: '500 ml to 3 L' },
  { value: '5', label: '5 L' },
  { value: 'jerrycan', label: '20 L and 25 L' },
];

export default function ProductFilterGrid({
  items = [],
  layout = '4',
  cardStyle = 'plain',
  linkLabel = '',
}) {
  const [size, setSize] = useState('all');
  const [category, setCategory] = useState('all');
  const [expanded, setExpanded] = useState(false);

  const hasFilters = useMemo(
    () => items.some((p) => p?.category || p?.sizeGroup),
    [items]
  );

  const categories = useMemo(() => {
    const seen = [];
    for (const p of items) {
      if (p?.category && !seen.includes(p.category)) seen.push(p.category);
    }
    return ['all', ...seen];
  }, [items]);

  // Sync with URL ?cat= param on initial load and listen for category card jumps
  useEffect(() => {
    if (!hasFilters) return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    if (cat) setCategory(cat);

    const onJump = (e) => {
      if (e.detail?.category) {
        setSize('all');
        setCategory(e.detail.category);
        setExpanded(true);
      }
    };
    window.addEventListener('cleany:filter-category', onJump);
    return () => window.removeEventListener('cleany:filter-category', onJump);
  }, [hasFilters]);

  const filtered = useMemo(() => {
    if (!hasFilters) return items;
    return items.filter((p) => {
      const okSize = size === 'all' || p.sizeGroup === size;
      const okCat = category === 'all' || p.category === category;
      return okSize && okCat;
    });
  }, [items, hasFilters, size, category]);

  const selectCategory = (cat) => {
    setCategory(cat);
    setExpanded(true);
    if (typeof window !== 'undefined') {
      const hash = window.location.hash || '';
      const next = cat === 'all' ? `${window.location.pathname}${hash}` : `?cat=${encodeURIComponent(cat)}${hash}`;
      window.history.replaceState(null, '', next);
    }
  };

  const resetFilters = () => {
    setSize('all');
    selectCategory('all');
  };

  const isShort = !expanded && size === 'all' && category === 'all' && filtered.length > 12;

  return (
    <>
      {hasFilters ? (
        <>
          <div id="rsz" className="fl fl-sz" role="group" aria-label="Filter by size">
            {DEFAULT_SIZES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={size === opt.value}
                onClick={() => {
                  setSize(opt.value);
                  setExpanded(true);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {categories.length > 1 ? (
            <div id="rct" className="fl" role="group" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => selectCategory(cat)}
                >
                  {cat === 'all' ? 'All products' : cat}
                </button>
              ))}
            </div>
          ) : null}
          <p className="rcount" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            {category !== 'all' ? ` in ${category}` : ''}
          </p>
        </>
      ) : null}

      {filtered.length > 0 ? (
        <>
          <div id="rgrid" className={`rg card-${cardStyle || 'plain'}${isShort ? ' short' : ''}`} style={{ '--cols': layout || '4' }}>
            {filtered.map((p, i) => {
              const cta = p.linkLabel || linkLabel;
              const external = Boolean(p.link && p.link.startsWith('http'));
              return (
                <a
                  className="card card-anim"
                  key={`${p.code || ''}-${p.name}-${p.size || ''}-${i}`}
                  href={p.link || '#'}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener' : undefined}
                  style={{ '--rd': `${Math.min(i, 11) * 30}ms` }}
                >
                  <div className="shot">
                    {p.image ? (
                      <Image
                        src={p.image}
                        alt={`${p.name}${p.size ? ` ${p.size}` : ''}`}
                        width={240}
                        height={240}
                        unoptimized
                      />
                    ) : null}
                    <i />
                  </div>
                  {p.code ? <small className="code">{p.code}</small> : null}
                  <b>{p.name}</b>
                  {p.size ? <span>{p.size}</span> : null}
                  {p.link && cta ? <em>{cta}</em> : null}
                </a>
              );
            })}
          </div>
          {isShort ? (
            <div id="rmore">
              <button type="button" className="btn btn-o" onClick={() => setExpanded(true)}>
                Show all products
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="rg-empty">
          <p>
            No products match {category !== 'all' ? `"${category}"` : 'this filter'}
            {size !== 'all' ? ' in the selected size' : ''}.
          </p>
          <button type="button" className="btn btn-o" onClick={resetFilters}>
            Show all products
          </button>
        </div>
      )}
    </>
  );
}
