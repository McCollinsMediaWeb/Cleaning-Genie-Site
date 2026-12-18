'use client';
import { useState } from 'react';

const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];

export default function EnquiryForm({ brand, brandName, whatsapp, section }) {
  const unit = section.volumeUnit || 'cartons';
  const types = section.businessTypes?.length ? section.businessTypes : ['Retailer', 'Distributor', 'Other'];
  const volumes = [`Under 10 ${unit}`, `10 to 50 ${unit}`, `50 to 200 ${unit}`, `More than 200 ${unit}`, 'Not sure yet'];
  const empty = { name: '', company: '', phone: '', businessType: types[0], emirate: EMIRATES[0], products: [], volume: volumes[0], notes: '', website: '' };
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', err: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (p) => setF({ ...f, products: f.products.includes(p) ? f.products.filter((x) => x !== p) : [...f.products, p] });

  const text = () =>
    `Hi, I would like trade pricing on ${brandName}.\n\nName: ${f.name}\nCompany: ${f.company}` +
    (f.phone ? `\nPhone: ${f.phone}` : '') +
    `\nBusiness type: ${f.businessType}\nEmirate: ${f.emirate}\nProducts: ${f.products.join(', ') || 'Not specified'}\nMonthly volume: ${f.volume}` +
    (f.notes ? `\nNotes: ${f.notes}` : '');

  const valid = () => {
    if (!f.name.trim() || !f.company.trim()) {
      setMsg({ text: 'Please add your name and company.', err: true });
      return false;
    }
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy || !valid()) return;
    setBusy(true);
    setMsg({ text: 'Sending...', err: false });
    try {
      const r = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, brand }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) {
        setMsg({ text: data.error || 'Could not send enquiry. Please try again.', err: true });
        return;
      }
      const waText = text();
      setF(empty);
      setMsg({ text: section.successText || 'Thank you. We will be in touch.', err: false });
      if (whatsapp) {
        const a = document.createElement('a');
        a.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(waText)}`;
        a.target = '_blank';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch {
      setMsg({ text: 'Network error. Please try again.', err: true });
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!valid()) return;
    const content = text();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content);
      } else {
        const ta = document.createElement('textarea');
        ta.value = content;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (!ok) throw new Error('execCommand failed');
      }
      setMsg({ text: 'Copied!', err: false });
    } catch {
      setMsg({ text: 'Copy is blocked here. Use the send button instead.', err: true });
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div style={{ position: 'absolute', left: '-9999px', opacity: 0, pointerEvents: 'none' }} aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
        </label>
      </div>
      <div className="row2">
        <label>Your name<input value={f.name} onChange={set('name')} autoComplete="name" required /></label>
        <label>Company<input value={f.company} onChange={set('company')} autoComplete="organization" required /></label>
      </div>
      <div className="row2">
        <label>Phone (optional)<input value={f.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" /></label>
        <label>Business type<select value={f.businessType} onChange={set('businessType')}>{types.map((t) => <option key={t}>{t}</option>)}</select></label>
      </div>
      <div className="row2">
        <label>Emirate<select value={f.emirate} onChange={set('emirate')}>{EMIRATES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Estimated monthly volume<select value={f.volume} onChange={set('volume')}>{volumes.map((t) => <option key={t}>{t}</option>)}</select></label>
      </div>
      {section.productOptions?.length ? (
        <fieldset>
          <legend>Products you are interested in</legend>
          <div className="chks">
            {section.productOptions.map((p) => (
              <label className="chk" key={p}>
                <input type="checkbox" checked={f.products.includes(p)} onChange={() => toggle(p)} />
                <span>{p}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <label>Message (optional)<textarea value={f.notes} onChange={set('notes')} placeholder="Products, sizes and how often you order" /></label>
      <div className="fa">
        <button className="btn btn-a" type="submit" disabled={busy}>{busy ? 'Sending...' : (section.buttonLabel || 'Send inquiry')}</button>
        <button className="btn btn-o" type="button" onClick={copy}>Copy enquiry</button>
        <span className={`msg ${msg.err ? 'err' : ''}`} aria-live="polite">{msg.text}</span>
      </div>
    </form>
  );
}
