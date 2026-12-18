import Image from 'next/image';
import BannerSlider from './BannerSlider';
import CategoryLink from './CategoryLink';
import EnquiryForm from './EnquiryForm';
import MobileNav from './MobileNav';
import Parallax from './Parallax';
import ProductFilterGrid from './ProductFilterGrid';

const yes = (v, d = true) => (v === undefined || v === '' ? d : v === 'yes' || v === true);

function Head({ s }) {
  if (!s.title && !s.subtitle) return null;
  return (
    <div className={`head ${s.align === 'center' ? 'center' : ''}`} data-reveal="">
      {s.title ? <h2>{s.title}</h2> : null}
      {s.subtitle ? <p className="sub">{s.subtitle}</p> : null}
    </div>
  );
}

function Hero({ s, site, enquiryId }) {
  const imgs = (s.images || []).filter((i) => i && i.src);
  const desktopBanner = s.bannerDesktop || imgs[0]?.src || s.bannerMobile;
  const mobileBanner = s.bannerMobile || desktopBanner;
  const isFullBanner = s.layout === 'full-banner' && (desktopBanner || mobileBanner);
  const showImgs = !isFullBanner && s.layout !== 'text-only' && imgs.length > 0;
  const isSingle = showImgs && imgs.length === 1;

  const textBlock = (
    <div className="ht">
      {s.tagline ? <p className="tag">{s.tagline}</p> : null}
      <h1>{s.title}</h1>
      {s.arabic ? <p className="ar" lang="ar" dir="rtl">{s.arabic}</p> : null}
      {s.lede ? <p className="sub lede">{s.lede}</p> : null}
      <div className="btns">
        {s.primaryLabel ? <a className="btn btn-a" href={`#${enquiryId}`}>{s.primaryLabel}</a> : null}
        {s.secondaryLabel ? (
          <a className="btn btn-o" href={s.secondaryLink || site.amazonStore || '#'} target="_blank" rel="noopener">{s.secondaryLabel}</a>
        ) : null}
      </div>
    </div>
  );

  if (isFullBanner) {
    return (
      <div className="hero-full">
        <div className="wrap hero-full-wrap">{textBlock}</div>
        <div className="hero-full-media">
          <picture>
            {desktopBanner ? <source media="(min-width: 1100px)" srcSet={desktopBanner} width="1920" height="650" /> : null}
            <img
              src={mobileBanner}
              alt={s.title || site.name || ''}
              width="800"
              height="667"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>
      </div>
    );
  }

  return (
    <div className={`wrap hero hero-${s.layout || 'text-left'}${isSingle ? ' hero-single' : ''}`}>
      {textBlock}
      {isSingle ? (
        <div className="hero-banner" style={{ '--hero-h': `${Number(s.imageHeight) || 440}px` }}>
          <img src={imgs[0].src} alt={s.title || site.name || ''} />
        </div>
      ) : showImgs ? (
        <div className="shelf" style={{ height: `clamp(240px, 36vw, ${Number(s.imageHeight) || 440}px)` }}>
          {imgs.map((im, i) => (
            <div className="hs" key={i} style={{ height: `${Number(im.height) || 80}%` }}>
              <img src={im.src} alt="" data-depth={(-0.03 - (i % 3) * 0.02).toFixed(2)} />
              <i />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Facts({ s }) {
  const isRow = (s.layout || 'row') === 'row';
  return (
    <div className="wrap">
      <div className={`facts facts-${s.layout || 'row'}`}>
        {(s.items || []).map((f, i) => {
          const m = isRow ? String(f.value || '').match(/^([^0-9]*)(\d+)(.*)$/) : null;
          return (
            <div key={i} data-reveal="" style={{ '--rd': `${Math.min(i, 5) * 60}ms` }}>
              {m ? (
                <b data-count={m[2]} data-prefix={m[1]} data-suffix={m[3]}>{f.value}</b>
              ) : (
                <b>{f.value}</b>
              )}
              <span>{f.label}</span>
            </div>
          );
        })}
      </div>
      {s.proofNote ? <p className="facts-note" data-reveal="">{s.proofNote}</p> : null}
    </div>
  );
}

function Categories({ s, rangeId }) {
  const linkLabel = s.linkLabel;
  return (
    <div className="wrap">
      <Head s={s} />
      <div className={`cg cg-${s.layout || 'cards'}`}>
        {(s.items || []).map((c, i) => {
          const filterCat = c.filterCategory || '';
          const href = c.link || (filterCat && rangeId ? `?cat=${encodeURIComponent(filterCat)}#${rangeId}` : linkLabel && rangeId ? `#${rangeId}` : '');
          const external = href && !href.startsWith('#') && !href.startsWith('?');
          const inner = (
            <>
              {s.layout !== 'text' ? (
                c.image ? (
                  <div className="cat-img">
                    <Image src={c.image} alt={c.name || ''} width={800} height={600} unoptimized />
                  </div>
                ) : (
                  <span className="ph" aria-hidden="true">{(c.name || '').slice(0, 1)}</span>
                )
              ) : null}
              <div className="cat-b">
                <b>{c.name}</b>
                {c.desc ? <span>{c.desc}</span> : null}
                {linkLabel ? <em>{linkLabel}</em> : null}
              </div>
            </>
          );
          return (
            <CategoryLink
              key={i}
              href={href}
              external={external}
              filterCategory={c.link ? '' : filterCat}
              rangeId={rangeId}
              index={i}
            >
              {inner}
            </CategoryLink>
          );
        })}
      </div>
    </div>
  );
}

function Products({ s }) {
  return (
    <div className="wrap">
      <Head s={s} />
      <ProductFilterGrid
        items={s.items || []}
        layout={s.layout || '4'}
        cardStyle={s.cardStyle || 'plain'}
        linkLabel={s.linkLabel || ''}
      />
      {s.note ? <p className="note">{s.note}</p> : null}
    </div>
  );
}

function Lists({ s }) {
  const L = (items) => (
    <ul className="ls">
      {(items || []).map((it, i) => (
        <li key={i} data-reveal="" style={{ '--rd': `${Math.min(i, 6) * 50}ms` }}><b>{it.title}</b>{it.text ? <span>{it.text}</span> : null}</li>
      ))}
    </ul>
  );
  return (
    <div className="wrap">
      <Head s={s} />
      <div className={`lists lists-${s.layout || 'two-column'}`}>
        <div>{s.leftTitle ? <h3>{s.leftTitle}</h3> : null}{L(s.leftItems)}</div>
        <div>{s.rightTitle ? <h3>{s.rightTitle}</h3> : null}{L(s.rightItems)}</div>
      </div>
    </div>
  );
}

function Text({ s }) {
  const paras = String(s.body || '').split(/\n\s*\n/).filter((p) => p.trim());
  const side = s.layout !== 'single' && (s.side || []).length > 0;
  return (
    <div className="wrap">
      <Head s={{ ...s, subtitle: '' }} />
      <div className={`txt ${side ? 'txt-side' : ''}`}>
        <div className="prose" data-reveal="">{paras.map((p, i) => <p key={i}>{p}</p>)}</div>
        {side ? (
          <dl className="side" data-reveal="" style={{ '--rd': '80ms' }}>
            {s.side.map((r, i) => (<div key={i}><dt>{r.label}</dt><dd>{r.value}</dd></div>))}
          </dl>
        ) : null}
      </div>
    </div>
  );
}

function Table({ s }) {
  return (
    <div className="wrap">
      <Head s={s} />
      <div className="tbl" data-reveal="">
        {(s.rows || []).map((r, i) => (
          <div className="tr" key={i}>
            <span className="tc">{r.code}</span>
            <span className="tn">{r.name}</span>
            <span className="tv">{r.variant}</span>
            <span className="ts">{r.size}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Cta({ s, site }) {
  const href = s.buttonLink || site.amazonStore || '#';
  const external = href.startsWith('http');
  return (
    <div className="wrap">
      <div className={`cta cta-${s.layout || 'boxed'}`} data-reveal="">
        <div>{s.title ? <h2>{s.title}</h2> : null}{s.subtitle ? <p className="sub">{s.subtitle}</p> : null}</div>
        {s.buttonLabel ? (
          <a
            className="btn btn-a"
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener' : undefined}
          >
            {s.buttonLabel}
          </a>
        ) : null}
      </div>
    </div>
  );
}

function Enquiry({ s, site }) {
  return (
    <div className={`wrap enq enq-${s.layout || 'split'}`}>
      <div data-reveal="">
        <h2>{s.title}</h2>
        {s.subtitle ? <p className="sub">{s.subtitle}</p> : null}
        {site.contact?.whatsappDisplay || site.contact?.email || site.contact?.deliveryNote ? (
          <div className="contact">
            {site.contact?.whatsappDisplay ? <div><b>WhatsApp</b><span>{site.contact.whatsappDisplay}</span></div> : null}
            {site.contact?.email ? <div><b>Email</b><span>{site.contact.email}</span></div> : null}
            {site.contact?.deliveryNote ? <div><b>Delivery</b><span>{site.contact.deliveryNote}</span></div> : null}
          </div>
        ) : null}
      </div>
      <div data-reveal="" style={{ '--rd': '80ms' }}>
        <EnquiryForm brand={site.brand} brandName={site.name} whatsapp={site.contact?.whatsapp} section={s} />
      </div>
    </div>
  );
}

function Refill({ s }) {
  const desktop = s.bannerDesktop || s.bannerMobile;
  const mobile = s.bannerMobile || s.bannerDesktop;
  return (
    <div className="wrap refill">
      {s.title ? <h2 className="refill-h">{s.title}</h2> : null}
      {s.subtitle ? <p className="sub">{s.subtitle}</p> : null}
      {desktop || mobile ? (
        <div className="refill-banner">
          <picture>
            {desktop ? <source media="(min-width: 768px)" srcSet={desktop} /> : null}
            <img src={mobile} alt={s.title || 'Refill station'} loading="lazy" />
          </picture>
        </div>
      ) : null}
      {(s.items || []).length > 0 ? (
        <div className="refill-grid">
          {s.items.map((loc, i) => (
            <div className="refill-card" key={i}>
              {loc.title ? <h3>{loc.title}</h3> : null}
              {loc.text ? <p>{loc.text}</p> : null}
              {loc.buttonLabel ? (
                <a className="btn btn-o" href={loc.buttonLink || '#'} target={loc.buttonLink ? '_blank' : undefined} rel={loc.buttonLink ? 'noopener' : undefined}>
                  {loc.buttonLabel}
                </a>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Banners({ s, enquiryId }) {
  return (
    <div className="wrap" data-reveal="">
      <BannerSlider slides={s.items} enquiryId={enquiryId} layout={s.layout} />
    </div>
  );
}

const RENDER = { hero: Hero, facts: Facts, banners: Banners, categories: Categories, products: Products, lists: Lists, text: Text, table: Table, cta: Cta, enquiry: Enquiry, refill: Refill };

export default function Site({ site, preview = false }) {
  const t = site.theme || {};
  const style = {
    '--a': t.accent, '--a2': t.accentDark, '--tint': t.tint, '--ink': t.ink, '--body': t.body,
    '--f': t.font === 'Archivo' || !t.font ? "var(--font-archivo), 'Archivo', system-ui, sans-serif" : `'${t.font}', system-ui, sans-serif`, '--hw': t.headingWeight || 700,
    '--r': `${Number(t.radius ?? 18)}px`,
    '--btnr': t.buttonShape === 'square' ? '3px' : t.buttonShape === 'rounded' ? '10px' : '999px',
    '--max': `${Number(t.maxWidth) || 1200}px`,
  };
  const sections = (site.sections || []).filter((s) => s.visible !== false);
  const enq = sections.find((s) => s.type === 'enquiry');
  const enquiryId = enq ? enq.anchor || enq.id : 'enquiry';
  const rng = sections.find((s) => s.type === 'products');
  const rangeId = rng ? rng.anchor || rng.id : '';
  const menu = sections.filter((s) => yes(s.inMenu, false) && s.anchor);
  const nav = site.nav || {};
  const bar = site.announcement;
  return (
    <div className="site" style={style}>
      {bar && yes(bar.enabled, false) && bar.text ? (
        <div className="promo-bar">
          <div className="wrap promo-in">
            <span>{bar.text}</span>
            {bar.linkLabel && bar.link ? (
              <a href={bar.link} target={bar.link.startsWith('http') ? '_blank' : undefined} rel={bar.link.startsWith('http') ? 'noopener' : undefined}>
                {bar.linkLabel} →
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
      {yes(nav.show) ? (
        <nav className={`nav ${yes(nav.sticky) ? 'sticky' : ''}`}>
          <div className="wrap nv">
            <a href="#top" aria-label={site.name}>
              {site.logo ? <Image src={site.logo} alt={site.name} width={400} height={66} unoptimized style={{ height: `${site.logoHeight || 36}px`, width: 'auto' }} /> : <b className="wordmark">{site.name}</b>}
            </a>
            <div className="nl">
              {menu.map((m) => (<a key={m.id} href={`#${m.anchor}`}>{m.menuLabel || m.title || m.anchor}</a>))}
              {nav.amazonLabel && site.amazonStore ? <a href={site.amazonStore} target="_blank" rel="noopener">{nav.amazonLabel}</a> : null}
              {nav.cta ? <a className="btn btn-a" href={`#${enquiryId}`}>{nav.cta}</a> : null}
              <MobileNav
                menu={menu}
                amazonLabel={nav.amazonLabel}
                amazonStore={site.amazonStore}
                ctaLabel={nav.cta}
                enquiryId={enquiryId}
              />
            </div>
          </div>
        </nav>
      ) : null}
      <main id="top">
        {sections.map((s) => {
          const C = RENDER[s.type];
          if (!C) return null;
          const imgs = (s.images || []).filter((i) => i && i.src);
          const isFullHero = s.type === 'hero' && s.layout === 'full-banner' && (s.bannerDesktop || s.bannerMobile || imgs.length > 0);
          const isSingleHero = !isFullHero && s.type === 'hero' && s.layout !== 'text-only' && imgs.length === 1;
          const heroMod = isFullHero ? ' t-hero-full' : isSingleHero ? ' t-hero-banner' : '';
          return (
            <section key={s.id} id={s.anchor || s.id} className={`band t-${s.type}${heroMod} bg-${s.background || 'white'} pad-${s.padding || 'normal'}`}>
              <C s={s} site={site} enquiryId={enquiryId} rangeId={rangeId} />
            </section>
          );
        })}
      </main>
      <footer className="foot">
        <div className="wrap ft">
          {site.logo ? <Image src={site.logo} alt={site.name} width={400} height={66} unoptimized style={{ height: `${Math.max(20, (site.logoHeight || 36) - 6)}px`, width: 'auto' }} /> : <b>{site.name}</b>}
          {site.footer?.text ? <span>{site.footer.text}</span> : null}
          {yes(site.footer?.showAmazon) && site.amazonStore ? <a href={site.amazonStore} target="_blank" rel="noopener">Amazon.ae store</a> : null}
          {site.contact?.whatsappDisplay ? <span>WhatsApp {site.contact.whatsappDisplay}</span> : null}
        </div>
      </footer>
      {!preview ? <Parallax /> : null}
    </div>
  );
}
