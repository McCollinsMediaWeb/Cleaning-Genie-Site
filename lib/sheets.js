const DEFAULT_TAB = 'GleanyGenie';

export async function appendEnquiryToSheet(entry) {
  const url = process.env.GOOGLE_SHEET_WEBHOOK_URL || process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!url) {
    throw new Error('GOOGLE_SHEET_WEBHOOK_URL is not configured');
  }

  const sheet = process.env.GOOGLE_SHEET_TAB || DEFAULT_TAB;
  const payload = {
    sheet,
    createdAt: entry.createdAt,
    brand: entry.brand,
    name: entry.name,
    company: entry.company,
    phone: entry.phone || '',
    businessType: entry.businessType || '',
    emirate: entry.emirate || '',
    volume: entry.volume || '',
    products: Array.isArray(entry.products) ? entry.products.join(', ') : '',
    notes: entry.notes || '',
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    redirect: 'follow',
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Google Sheet webhook failed (${res.status}): ${body.slice(0, 200)}`);
  }

  const text = await res.text().catch(() => '');
  if (text) {
    try {
      const json = JSON.parse(text);
      if (json && (json.ok === false || json.error)) {
        throw new Error(json.error || 'Google Sheet webhook rejected submission');
      }
    } catch (err) {
      if (err instanceof SyntaxError) return;
      throw err;
    }
  }
}
