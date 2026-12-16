'use client';
import { useMemo, useState } from 'react';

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

  const filtered = useMemo(() => {
    if (!hasFilters) return items;
    return items.filter((p) => {
      const okSize = size === 'all' || p.sizeGroup === size;
      const okCat = category === 'all' || p.category === category;
      return okSize && okCat;
    });
  }, [items, hasFilters, size, category]);

  return (
    <>
      {hasFilters ? (
        <>
          <div className="fl fl-sz" role="group" aria-label="Filter by size">
            {DEFAULT_SIZES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={size === opt.value}
                onClick={() => setSize(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {categories.length > 1 ? (
            <div className="fl" role="group" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'all' ? 'All products' : cat}
                </button>
              ))}
            </div>
          ) : null}
          <p className="rcount" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
          </p>
        </>
      ) : null}

      {filtered.length > 0 ? (
        <div className={`rg card-${cardStyle || 'plain'}`} style={{ '--cols': layout || '4' }}>
          {filtered.map((p, i) => {
            const cta = p.linkLabel || linkLabel;
            return (
              <a
                className="card"
                key={`${p.code || ''}-${p.name}-${p.size || ''}-${i}`}
                href={p.link || '#'}
                target={p.link ? '_blank' : undefined}
                rel={p.link ? 'noopener' : undefined}
              >
                <div className="shot">
                  {p.image ? <img src={p.image} alt={`${p.name}${p.size ? ` ${p.size}` : ''}`} loading="lazy" /> : null}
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
      ) : (
        <div className="rg-empty">
          <p>No products match this size and category.</p>
          <button
            type="button"
            className="btn btn-o"
            onClick={() => {
              setSize('all');
              setCategory('all');
            }}
          >
            Show all products
          </button>
        </div>
      )}
    </>
  );
}
