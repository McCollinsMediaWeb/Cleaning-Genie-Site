import { isBrand } from '@/lib/brands';
import { appendEnquiryToSheet } from '@/lib/sheets';
import { saveEnquiry } from '@/lib/store';

const clip = (v, n = 500) => String(v ?? '').slice(0, n);

export async function POST(req) {
  let b;
  try { b = await req.json(); } catch { return Response.json({ error: 'Bad request' }, { status: 400 }); }

  // Honeypot check: silently accept bot submissions without forwarding.
  if (b.website && String(b.website).trim() !== '') {
    return Response.json({ ok: true });
  }

  const name = clip(b.name, 120).trim();
  const company = clip(b.company, 160).trim();
  if (!isBrand(b.brand) || !name || !company) {
    return Response.json({ error: 'Please add your name and company.' }, { status: 400 });
  }

  const e = {
    brand: b.brand,
    name,
    company,
    phone: clip(b.phone, 40).trim(),
    businessType: clip(b.businessType, 80),
    emirate: clip(b.emirate, 40),
    products: Array.isArray(b.products) ? b.products.slice(0, 30).map((p) => clip(p, 80)) : [],
    volume: clip(b.volume, 60),
    notes: clip(b.notes, 2000).trim(),
    createdAt: new Date().toISOString(),
  };

  try { await saveEnquiry(e); } catch (err) { console.error('Blob saveEnquiry error:', err); }

  try {
    await appendEnquiryToSheet(e);
  } catch (err) {
    console.error('Google Sheets error:', err);
    return Response.json(
      { error: 'Could not send your enquiry right now. Please try again or contact us on WhatsApp.' },
      { status: 502 }
    );
  }

  return Response.json({ ok: true });
}
