// Läuft auf dem Server (Vercel). Der geheime Schlüssel steht nur in der Umgebungsvariable STRIPE_SECRET_KEY.
const fs = require('fs'), path = require('path');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Nur POST erlaubt.' });
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return res.status(500).json({ error: 'STRIPE_SECRET_KEY fehlt auf dem Server.' });
  let cat;
  try { cat = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'produkte.json'), 'utf8')); }
  catch (e) { return res.status(500).json({ error: 'Produktkatalog nicht gefunden.' }); }
  const items = (req.body && req.body.items) || [];
  if (!Array.isArray(items) || !items.length || items.length > 20) return res.status(400).json({ error: 'Warenkorb ungültig.' });
  const base = process.env.SITE_URL || 'https://' + req.headers.host;
  const f = new URLSearchParams();
  f.set('mode', 'payment');
  f.set('success_url', base + '/#danke');
  f.set('cancel_url', base + '/#warenkorb');
  f.set('billing_address_collection', 'required');
  ['DE', 'AT', 'CH'].forEach((c, i) => f.set(`shipping_address_collection[allowed_countries][${i}]`, c));
  let sum = 0;
  for (let n = 0; n < items.length; n++) {
    const it = items[n], p = cat.find(x => x.id === it.id), q = Math.floor(Number(it.qty));
    // Preise kommen NUR aus produkte.json auf dem Server, nie vom Browser.
    if (!p || !p.sizes.includes(it.size) || !(q >= 1 && q <= 10)) return res.status(400).json({ error: 'Ungültiger Artikel im Warenkorb.' });
    const cents = Math.round(p.price * 100); sum += cents * q;
    f.set(`line_items[${n}][quantity]`, q);
    f.set(`line_items[${n}][price_data][currency]`, 'eur');
    f.set(`line_items[${n}][price_data][unit_amount]`, cents);
    f.set(`line_items[${n}][price_data][product_data][name]`, `${p.name} (Größe ${it.size})`);
    f.set(`line_items[${n}][price_data][product_data][metadata][size]`, it.size);
    f.set(`line_items[${n}][price_data][product_data][metadata][product_id]`, p.id);
  }
  f.set('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
  f.set('shipping_options[0][shipping_rate_data][display_name]', 'Standardversand');
  f.set('shipping_options[0][shipping_rate_data][fixed_amount][amount]', sum >= 15000 ? 0 : 690);
  f.set('shipping_options[0][shipping_rate_data][fixed_amount][currency]', 'eur');
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: f
  });
  const d = await r.json();
  if (!r.ok) return res.status(502).json({ error: 'Stripe: ' + ((d.error && d.error.message) || 'Fehler') });
  res.status(200).json({ url: d.url });
};
