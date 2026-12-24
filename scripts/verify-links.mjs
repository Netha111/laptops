// Verify every buyable laptop's buy link on Amazon.in: page exists, right model, in stock, price.
// Usage: node scripts/verify-links.mjs <merged.json> <out.json>
import fs from 'node:fs'
const [inFile, outFile] = process.argv.slice(2)
const rows = JSON.parse(fs.readFileSync(inFile, 'utf8')).filter((l) => l.availability !== 'discontinued' && l.availability !== 'not_found')
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
const H = { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9', Accept: 'text/html' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function resolveAsin(url) {
  let u = url
  if (/amzn\.to/.test(u)) { try { const r = await fetch(u, { headers: H, redirect: 'follow' }); u = r.url } catch {} }
  const m = u.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/)
  return m ? m[1] : null
}
const cpuToken = (s) => (String(s).match(/(\d{4,5}[A-Z]{0,2}|M[456]|\d{3}[VHU]|Ryzen \w+ \d+|Silver \d+|X1[EP]?-?\d*|Core \d \d{3}[A-Z]?)/i) || [''])[0].toLowerCase()
const out = []
for (const l of rows) {
  const url = l.affiliate_amazon_in || ''
  const rec = { slug: l.slug, name: l.name, brand: l.brand, url, store: /amazon|amzn/.test(url) ? 'amazon' : url ? new URL(url).hostname : 'none', price_data: l.price_inr }
  if (rec.store === 'amazon') {
    const asin = await resolveAsin(url)
    rec.asin = asin
    if (asin) {
      try {
        const r = await fetch(`https://www.amazon.in/dp/${asin}`, { headers: H })
        const html = await r.text()
        rec.http = r.status
        rec.title = (html.match(/<span id="productTitle"[^>]*>([^<]*)/) || [])[1]?.trim().replace(/\s+/g, ' ').slice(0, 140) || ''
        rec.captcha = /captcha/i.test(html) && !rec.title
        rec.in_stock = /id="availability"[\s\S]{0,400}?(In stock|Only \d+ left)/i.test(html)
        rec.unavailable = /Currently unavailable/i.test(html)
        const p = (html.match(/class="a-price-whole">([\d,]+)/) || [])[1]
        rec.price_live = p ? Number(p.replace(/,/g, '')) : null
        const t = rec.title.toLowerCase()
        rec.brand_ok = t.includes(String(l.brand).toLowerCase())
        const tok = cpuToken(l.cpu_model)
        rec.cpu_ok = tok ? t.replace(/-/g, ' ').includes(tok.replace(/-/g, ' ')) || t.includes(tok) : null
      } catch (e) { rec.error = String(e) }
      await sleep(1500 + Math.random() * 1500)
    }
  }
  out.push(rec)
  process.stdout.write(`${rec.store === 'amazon' ? (rec.http ?? '-') : rec.store} ${rec.in_stock ? 'STOCK' : rec.unavailable ? 'UNAVAIL' : '-'} brand:${rec.brand_ok ?? '-'} cpu:${rec.cpu_ok ?? '-'} ₹${rec.price_live ?? '-'} vs ${rec.price_data} | ${l.slug}\n`)
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 2))
