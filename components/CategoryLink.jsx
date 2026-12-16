'use client';

export default function CategoryLink({ href, external, filterCategory, rangeId, children, index = 0 }) {
  const onClick = (e) => {
    if (external || !filterCategory || !rangeId) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const url = `?cat=${encodeURIComponent(filterCategory)}#${rangeId}`;
    window.history.replaceState(null, '', url);
    window.dispatchEvent(new CustomEvent('cleany:filter-category', { detail: { category: filterCategory } }));
    const target = document.getElementById(rangeId);
    if (target) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  if (!href) {
    return (
      <div className="cat" data-reveal="" style={{ '--rd': `${Math.min(index, 8) * 45}ms` }}>
        {children}
      </div>
    );
  }

  return (
    <a
      className="cat"
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener' : undefined}
      onClick={onClick}
      data-reveal=""
      style={{ '--rd': `${Math.min(index, 8) * 45}ms` }}
    >
      {children}
    </a>
  );
}
